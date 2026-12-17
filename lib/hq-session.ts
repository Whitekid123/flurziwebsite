import "server-only";
import { cookies } from "next/headers";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const cookieName = "__Host-hq";
const lifetime = 1800;
const options = { secure: true, httpOnly: true, sameSite: "strict", path: "/" } as const;

function config() {
  const hash = process.env.HQ_PASSWORD_HASH ?? "";
  const key = process.env.HQ_SESSION_KEY ?? "";
  if (/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash) && /^[a-f0-9]{64}$/.test(key)) {
    return { hash, key };
  }
}

function sign(payload: string, settings: NonNullable<ReturnType<typeof config>>) {
  return createHmac("sha256", settings.key).update(settings.hash + "." + payload).digest("hex");
}

export async function hasSession() {
  const jar = await cookies();
  const settings = config();
  const token = jar.get(cookieName)?.value ?? "";
  if (!settings || !/^\d{13}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expires, nonce, signature] = token.split(".");
  const expected = sign(expires + "." + nonce, settings);
  return Number(expires) > Date.now() && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

// Temporary verifier for the sample-only view. It cannot issue a staff cookie.
const demoHash = "c49310f9468cb6d2a436eba2f89c0c57:27f8b0ab2cb2e7f63996589d22439bed5c26fa31a4885acca2b9872e3ebabfce212bd76209a9b55391fd8582b80ac719001b65b681a89d13597842a08ff3ab08";

export function demoEnabled() {
  return process.env.HQ_PASSWORD_HASH === undefined && process.env.HQ_SESSION_KEY === undefined;
}

// Per-process backstop. Apply distributed throttling at the deployment edge too.
let attempts = 0;
let resetAt = 0;
async function matches(password: string, hash: string) {
  if (password.length > 256) return false;
  if (Date.now() >= resetAt) {
    attempts = 0;
    resetAt = Date.now() + 60_000;
  }
  if (++attempts > 5) return false;
  const [salt, digest] = hash.split(":");
  const actual = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 131072, maxmem: 192 * 1024 ** 2 },
      (error, result) => error ? reject(error) : resolve(result));
  });
  return timingSafeEqual(actual, Buffer.from(digest, "hex"));
}

export async function verifyDemo(password: string) {
  return demoEnabled() && matches(password, demoHash);
}

export async function authenticate(password: string) {
  const settings = config();
  if (!settings || !await matches(password, settings.hash)) return false;
  const payload = (Date.now() + lifetime * 1000) + "." + randomBytes(16).toString("hex");
  (await cookies()).set(cookieName, payload + "." + sign(payload, settings), { ...options, maxAge: lifetime });
  return true;
}

export async function clearSession() {
  (await cookies()).set(cookieName, "", { ...options, maxAge: 0 });
}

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

// Per-process backstop. Apply distributed throttling at the deployment edge too.
let attempts = 0;
let resetAt = 0;
export async function authenticate(password: string) {
  const settings = config();
  if (!settings || password.length > 256) return false;
  if (Date.now() >= resetAt) {
    attempts = 0;
    resetAt = Date.now() + 60_000;
  }
  if (++attempts > 5) return false;
  const [salt, digest] = settings.hash.split(":");
  const actual = await new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 131072, maxmem: 192 * 1024 ** 2 },
      (error, result) => error ? reject(error) : resolve(result));
  });
  if (!timingSafeEqual(actual, Buffer.from(digest, "hex"))) return false;
  const payload = (Date.now() + lifetime * 1000) + "." + randomBytes(16).toString("hex");
  (await cookies()).set(cookieName, payload + "." + sign(payload, settings), { ...options, maxAge: lifetime });
  return true;
}

export async function clearSession() {
  (await cookies()).set(cookieName, "", { ...options, maxAge: 0 });
}

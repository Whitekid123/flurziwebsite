import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";

const password = readFileSync(0, "utf8").replace(/\r?\n$/, "");
if (password.length < 16 || password.length > 256) throw Error("Use 16–256 characters");
const salt = randomBytes(16).toString("hex");
const digest = scryptSync(password, salt, 64, { N: 131072, maxmem: 192 * 1024 ** 2 });
console.log("HQ_PASSWORD_HASH=" + salt + ":" + digest.toString("hex"));
console.log("HQ_SESSION_KEY=" + randomBytes(32).toString("hex"));

import "server-only";
import {
  randomInt,
  randomBytes,
  createHmac,
  createCipheriv,
  createDecipheriv,
} from "node:crypto";
function key(name: string) {
  const value = process.env[name];
  if (!value || !/^[0-9a-f]{64}$/.test(value))
    throw Error("Sunucu yapılandırması eksik");
  return Buffer.from(value, "hex");
}
export const mac = (input: string, purpose = "AUTH_KEY") =>
  createHmac("sha256", key(purpose)).update(input).digest("hex");
export const digest = (slug: string, code: string) =>
  mac(slug + ":" + code, "CODE_KEY");
export const recovery = (slug: string) => mac("owner:" + slug);
export const token = () => randomBytes(32).toString("hex");
export function seal(code: string, scope: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key("BOX_KEY"), iv);
  cipher.setAAD(Buffer.from(scope));
  return Buffer.concat([
    iv,
    cipher.update(code),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64");
}
export function open(data: string, scope: string) {
  const buf = Buffer.from(data, "base64"),
    cipher = createDecipheriv(
      "aes-256-gcm",
      key("BOX_KEY"),
      buf.subarray(0, 12),
    );
  cipher.setAAD(Buffer.from(scope));
  cipher.setAuthTag(buf.subarray(-16));
  return Buffer.concat([
    cipher.update(buf.subarray(12, -16)),
    cipher.final(),
  ]).toString();
}
export function pair(n: number) {
  if (!Number.isInteger(n) || n < 2 || n > 50) throw RangeError();
  const ids = Array.from({ length: n }, (_, i) => i);
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
  } while (ids.some((v, i) => v === i));
  return ids;
}
export const formatCode = (n: number) => String(n).padStart(4, "0");
export function codes(n: number) {
  if (!Number.isInteger(n) || n < 2 || n > 50) throw RangeError();
  const set = new Set<string>();
  while (set.size < n) set.add(formatCode(randomInt(10000)));
  return [...set];
}

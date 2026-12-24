
import crypto from "crypto";

const key = process.env.EMAIL_ENCRYPTION_KEY;

if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
  throw new Error("EMAIL_ENCRYPTION_KEY must be 64 hexadecimal characters");
}

const KEY_BUFFER = Buffer.from(key, "hex");

export function encryptPassword(password) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    KEY_BUFFER,
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(password, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

export function decryptPassword(encryptedValue) {
  const [ivHex, authTagHex, encryptedHex] =
    encryptedValue.split(":");

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error("Invalid encrypted SMTP password");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    KEY_BUFFER,
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

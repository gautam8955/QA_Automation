import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

import { Injectable } from "@nestjs/common";

@Injectable()
export class CredentialService {
  encrypt(plainText: string, secret: string): string {
    const iv = randomBytes(16);
    const key = scryptSync(secret, "qa-automation", 32);
    const cipher = createCipheriv("aes-256-cbc", key, iv);
    const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
    return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
  }

  decrypt(encoded: string, secret: string): string {
    const [ivHex, payloadHex] = encoded.split(":");
    const iv = Buffer.from(ivHex, "hex");
    const payload = Buffer.from(payloadHex, "hex");
    const key = scryptSync(secret, "qa-automation", 32);
    const decipher = createDecipheriv("aes-256-cbc", key, iv);
    const decrypted = Buffer.concat([decipher.update(payload), decipher.final()]);
    return decrypted.toString("utf8");
  }
}

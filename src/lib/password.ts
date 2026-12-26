import "server-only";

import {
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";

export function validPassword(password: unknown): password is string {
  return (
    typeof password === "string" &&
    password.length >= 12 &&
    password.length <= 128
  );
}

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      {
        N: 32768,
        r: 8,
        p: 3,
        maxmem: 64 * 1024 * 1024,
      },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      }
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await derive(password, salt);

  return `scrypt-v1:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string | null
) {
  const valid = /^scrypt-v1:[a-f0-9]{32}:[a-f0-9]{128}$/
    .test(stored || "");

  const parts = valid
    ? stored!.split(":")
    : ["scrypt-v1", "0".repeat(32), "0".repeat(128)];

  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");

  const actual = await derive(password, salt);

  return valid && timingSafeEqual(actual, expected);
}
import { describe, expect, it } from "vitest";
import { BcryptPasswordHasher } from "../../src/infrastructure/crypto/bcrypt-password.hasher.js";

describe("bcrypt", () => {
  it("no almacena el secreto en claro", async () => {
    const bcrypt = new BcryptPasswordHasher(4);
    const hash = await bcrypt.hash("Clase12345");
    expect(hash).not.toBe("Clase12345");
    expect(await bcrypt.verify("Clase12345", hash)).toBe(true);
    expect(await bcrypt.verify("incorrecta", hash)).toBe(false);
  });
});

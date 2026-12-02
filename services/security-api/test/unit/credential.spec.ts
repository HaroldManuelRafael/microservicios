import { describe, expect, it } from "vitest";
import { Credential } from "../../src/domain/credentials/credential.js";
describe("Credential", () => {
  it("normaliza el nombre de acceso", () => {
    const c = Credential.create({
      administrationUserId: 7,
      username: " ADMIN ",
      passwordHash: "hash",
    });
    expect(c.username).toBe("admin");
    expect(c.isActive).toBe(true);
  });

  it("rechaza identidades inválidas", () => {

    expect(() =>
      Credential.create({
        administrationUserId: 0,
        username: "admin",
        passwordHash: "hash",
      }),
    ).toThrow();

    expect(() =>
      Credential.create({
        administrationUserId: 7,
        username: " ",
        passwordHash: "hash",
      }),
    ).toThrow();

  });
});

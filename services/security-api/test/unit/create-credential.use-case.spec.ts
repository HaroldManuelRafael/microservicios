import { describe, expect, it } from "vitest";
import { InMemoryCredentialRepository } from "../helpers/in-memory-credential.repository.js";
import { CreateCredentialUseCase } from "../../src/application/auth/create-credential.use-case.js";
const passwords = {
  hash: async (p: string) => `fake:${p}`,
  verify: async () => true,
};
describe("CreateCredentialUseCase", () => {
  it("persiste hash y no lo expone", async () => {
    const repo = new InMemoryCredentialRepository();
    const use = new CreateCredentialUseCase(repo, passwords);
    const response = await use.execute({
      administrationUserId: 7,
      usuario: "ADMIN",
      password: "Clase12345",
    });
    expect(response).toEqual({
      administrationUserId: 7,
      usuario: "admin",
      activo: true,
    });
    expect((await repo.findByUserId(7))?.passwordHash).toBe("fake:Clase12345");

    await use.execute({
      administrationUserId: 7,
      usuario: "admin",
      password: "OtraClase123",
    });

    expect((await repo.findByUserId(7))?.passwordHash).toBe(
      "fake:OtraClase123",
    );

    await expect(
      use.execute({
        administrationUserId: 8,
        usuario: "admin",
        password: "OtraClase123",
      }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("rechaza contraseñas por debajo de 8 caracteres", async () => {
    const use = new CreateCredentialUseCase(
      new InMemoryCredentialRepository(),
      passwords,
    );
    await expect(
      use.execute({
        administrationUserId: 1,
        usuario: "admin",
        password: "corta",
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});

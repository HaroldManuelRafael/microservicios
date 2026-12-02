import { describe, expect, it } from "vitest";
import { Credential } from "../../src/domain/credentials/credential.js";
import { InMemoryCredentialRepository } from "../helpers/in-memory-credential.repository.js";
import { ChangePasswordUseCase } from "../../src/application/auth/change-password.use-case.js";
import { DeleteCredentialUseCase } from "../../src/application/auth/delete-credential.use-case.js";

describe("Gestión de credenciales", () => {
  it("cambia el hash, rechaza un id desconocido y revoca", async () => {
    const repo = new InMemoryCredentialRepository();
    await repo.save(
      Credential.create({
        administrationUserId: 7,
        username: "admin",
        passwordHash: "old",
      }),
    );
    const passwords = {
      hash: async (p: string) => `fake:${p}`,
      verify: async () => true,
    };
    const change = new ChangePasswordUseCase(repo, passwords);
    await change.execute(7, "OtraClave123");
    expect((await repo.findByUserId(7))?.passwordHash).toBe(
      "fake:OtraClave123",
    );
    await expect(change.execute(99, "OtraClave123")).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(change.execute(7, "corta")).rejects.toMatchObject({
      statusCode: 400,
    });
    await new DeleteCredentialUseCase(repo).execute(7);
    expect(await repo.findByUserId(7)).toBeNull();
  });
});

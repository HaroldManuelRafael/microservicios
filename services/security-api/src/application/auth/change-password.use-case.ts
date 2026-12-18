import { Credential } from "../../domain/credentials/credential.js";
import type { CredentialRepository } from "../../domain/credentials/credential-repository.js";
import type { PasswordHasher } from "./password-hasher.js";
import { assertPassword } from "./create-credential.use-case.js";
import { ApplicationError } from "../shared/application-error.js";

export class ChangePasswordUseCase {
  constructor(
    private readonly credentials: CredentialRepository,
    private readonly passwords: PasswordHasher,
  ) {}
  async execute(id: number, password: string) {
    assertPassword(password);
    const c = await this.credentials.findByUserId(id);
    if (!c)
      throw new ApplicationError(
        "CREDENTIAL_NOT_FOUND",
        "Credencial no existe",
        404,
      );
    await this.credentials.save(
      Credential.create({
        administrationUserId: id,
        username: c.username,
        passwordHash: await this.passwords.hash(password),
        displayName: c.displayName,
        role: c.role,
        cargo: c.cargo,
        modules: c.modules,
      }),
    );
  }
}

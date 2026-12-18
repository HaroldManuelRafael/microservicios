import { Credential } from "../../domain/credentials/credential.js";
import type { CredentialRepository } from "../../domain/credentials/credential-repository.js";
import type { PasswordHasher } from "./password-hasher.js";
import { ApplicationError } from "../shared/application-error.js";

export function assertPassword(password: string) {
  if ([...password].length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new ApplicationError(
      "PASSWORD_POLICY",
      "Contraseña: mínimo 8 caracteres y máximo 72bytes",
      400,
    );
  }
}

export class CreateCredentialUseCase {
  constructor(
    private readonly credentials: CredentialRepository,
    private readonly passwords: PasswordHasher,
  ) {}
  
  async execute(input: {
    administrationUserId: number;
    usuario: string;
    password: string;
    displayName?: string;
  }) {
    assertPassword(input.password);
    const username = input.usuario.trim().toLowerCase();
    if (
      !Number.isSafeInteger(input.administrationUserId) ||
      input.administrationUserId <= 0 ||
      username.length < 3 ||
      username.length > 80
    ) {
      throw new ApplicationError("INVALID_IDENTITY", "Identidad inválida", 400);
    }
    const [byName, byId] = await Promise.all([
      this.credentials.findByUsername(username),
      this.credentials.findByUserId(input.administrationUserId),
    ]);
    if (
      (byName && byName.administrationUserId !== input.administrationUserId) ||
      (byId && byId.username !== username)
    ) {
      throw new ApplicationError(
        "CREDENTIAL_EXISTS",
        "Credencial ya asociada",
        409,
      );
    }
    const c = Credential.create({
      administrationUserId: input.administrationUserId,
      username,
      passwordHash: await this.passwords.hash(input.password),
      ...(byId
        ? {
            displayName: input.displayName ?? byId.displayName,
            role: byId.role,
            cargo: byId.cargo,
            modules: byId.modules,
          }
        : input.displayName
          ? { displayName: input.displayName }
          : {}),
    });
    const saved = await this.credentials.save(c);
    return {
      administrationUserId: saved.administrationUserId,
      usuario: saved.username,
      activo: saved.isActive,
    };
  }
}

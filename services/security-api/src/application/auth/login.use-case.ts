import jwt from "jsonwebtoken";
import type { CredentialRepository } from "../../domain/credentials/credential-repository.js";
import type { PasswordHasher } from "./password-hasher.js";

export interface LoginPayload {
  token: string;
  usuario: {
    id: number;
    nombre: string;
    usuario: string;
    rol: string;
    cargo: string;
    modulos: string[];
  };
}

export class LoginUseCase {
  constructor(
    private readonly credentials: CredentialRepository,
    private readonly passwords: PasswordHasher,
    private readonly jwtSecret: string,
    private readonly issuer = "sigma-security-api",
    private readonly expiresIn: NonNullable<jwt.SignOptions["expiresIn"]> = "8h",
  ) {}

  async execute(username: string, password: string): Promise<LoginPayload | null> {
    const credential = await this.credentials.findByUsername(username);
    if (!credential || !credential.isActive) return null;
    if (!(await this.passwords.verify(password, credential.passwordHash))) return null;

    const usuario = {
      id: credential.administrationUserId,
      nombre: credential.displayName,
      usuario: credential.username,
      rol: credential.role,
      cargo: credential.cargo,
      modulos: credential.modules,
    };
    const token = jwt.sign(
      { username: credential.username, role: credential.role, modules: credential.modules },
      this.jwtSecret,
      {
        algorithm: "HS256",
        subject: String(credential.administrationUserId),
        issuer: this.issuer,
        expiresIn: this.expiresIn,
      },
    );
    return { token, usuario };
  }
}

export class Credential {
  private constructor(
    readonly administrationUserId: number,
    readonly username: string,
    readonly passwordHash: string,
    readonly isActive: boolean,
    readonly displayName: string,
    readonly role: string,
    readonly cargo: string,
    readonly modules: string[],
  ) {}
  static create(input: {
    administrationUserId: number;
    username: string;
    passwordHash: string;
    displayName?: string;
    role?: string;
    cargo?: string;
    modules?: string[];
  }) {
    const username = input.username.trim().toLowerCase();
    if (
      !Number.isInteger(input.administrationUserId) ||
      input.administrationUserId <= 0 ||
      username.length < 3 ||
      username.length > 80 ||
      !input.passwordHash
    ) {
      throw new Error("Credencial inválida");
    }
    return new Credential(
      input.administrationUserId,
      username,
      input.passwordHash,
      true,
      input.displayName?.trim() || username,
      input.role ?? "USUARIO",
      input.cargo ?? "Usuario",
      input.modules ?? [],
    );
  }
  
  static rehydrate(input: {
    administrationUserId: number;
    username: string;
    passwordHash: string;
    isActive: boolean;
    displayName?: string;
    role?: string;
    cargo?: string;
    modules?: string[];
  }) {
    return new Credential(
      input.administrationUserId,
      input.username,
      input.passwordHash,
      input.isActive,
      input.displayName ?? input.username,
      input.role ?? "USUARIO",
      input.cargo ?? "Usuario",
      input.modules ?? [],
    );
  }
}

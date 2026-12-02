export class Credential {
  private constructor(
    readonly administrationUserId: number,
    readonly username: string,
    readonly passwordHash: string,
    readonly isActive: boolean,
  ) {}
  static create(input: {
    administrationUserId: number;
    username: string;
    passwordHash: string;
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
    );
  }
  
  static rehydrate(input: {
    administrationUserId: number;
    username: string;
    passwordHash: string;
    isActive: boolean;
  }) {
    return new Credential(
      input.administrationUserId,
      input.username,
      input.passwordHash,
      input.isActive,
    );
  }
}

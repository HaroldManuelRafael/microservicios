import type { CredentialRepository } from "../../domain/credentials/credential-repository.js";
export class DeleteCredentialUseCase {
  constructor(private readonly credentials: CredentialRepository) {}
  execute(id: number) {
    return this.credentials.deleteByUserId(id);
  }
}

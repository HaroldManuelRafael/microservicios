import type { Credential } from "../../src/domain/credentials/credential.js";
import type { CredentialRepository } from "../../src/domain/credentials/credential-repository.js";
export class InMemoryCredentialRepository implements CredentialRepository {
  private readonly items = new Map<number, Credential>();
  async findByUsername(username: string) {
    return (
      [...this.items.values()].find(
        (c) => c.username === username.trim().toLowerCase(),
      ) ?? null
    );
  }
  async findByUserId(id: number) {
    return this.items.get(id) ?? null;
  }
  async save(c: Credential) {
    this.items.set(c.administrationUserId, c);
    return c;
  }
  async deleteByUserId(id: number) {
    this.items.delete(id);
  }
  async count() {
    return this.items.size;
  }
}

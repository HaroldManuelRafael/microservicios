import type { Credential } from "./credential.js";
export interface CredentialRepository {
  findByUsername(username: string): Promise<Credential | null>;
  findByUserId(id: number): Promise<Credential | null>;
  save(credential: Credential): Promise<Credential>;
  deleteByUserId(id: number): Promise<void>;
  count(): Promise<number>;
}

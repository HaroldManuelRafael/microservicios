import type { DataSource } from "typeorm";
import { Credential } from "../../../../domain/credentials/credential.js";
import type { CredentialRepository } from "../../../../domain/credentials/credential-repository.js";
import { ApplicationError } from "../../../../application/shared/application-error.js";

type Row = {
  administration_user_id: number;
  username: string;
  password_hash: string;
  is_active: boolean;
};

const map = (r: Row) =>
  Credential.rehydrate({
    administrationUserId: r.administration_user_id,
    username: r.username,
    passwordHash: r.password_hash,
    isActive: r.is_active,
  });

export class TypeOrmCredentialRepository implements CredentialRepository {
  constructor(private readonly db: DataSource) {}

  async findByUsername(username: string) {
    const rows: Row[] = await this.db.query(
      "SELECT * FROM sec_credentials WHERE username=$1",
      [username.trim().toLowerCase()],
    );
    return rows[0] ? map(rows[0]) : null;
  }

  async findByUserId(id: number) {
    const rows: Row[] = await this.db.query(
      "SELECT * FROM sec_credentials WHERE administration_user_id=$1",
      [id],
    );
    return rows[0] ? map(rows[0]) : null;
  }

  async save(c: Credential) {
    const rows: Row[] = await this.db.query(
      `INSERT INTO sec_credentials
        (administration_user_id,username,password_hash,is_active) VALUES ($1,$2,$3,$4)
        ON CONFLICT (administration_user_id) DO UPDATE SET
        password_hash=EXCLUDED.password_hash, is_active=EXCLUDED.is_active
        WHERE sec_credentials.username=EXCLUDED.username RETURNING *`,
      [c.administrationUserId, c.username, c.passwordHash, c.isActive],
    );
    if (!rows[0])
      throw new ApplicationError(
        "CREDENTIAL_EXISTS",
        "Identidad de credencial incompatible",
        409,
      );
    return map(rows[0]);
  }
  
  async deleteByUserId(id: number) {
    await this.db.query(
      "DELETE FROM sec_credentials WHERE administration_user_id=$1",
      [id],
    );
  }
}

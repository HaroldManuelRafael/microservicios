import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateSecurityCore1796178793295 implements MigrationInterface {
    
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE sec_credentials (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    administration_user_id integer NOT NULL UNIQUE,
    username varchar(80) NOT NULL UNIQUE,
    password_hash varchar(100) NOT NULL,
    is_active boolean NOT NULL DEFAULT true,
    CHECK (username = lower(username))
    )`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query("DROP TABLE sec_credentials");
  }
}

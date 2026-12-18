import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddCredentialProfile1796178793296 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE sec_credentials
      ADD COLUMN IF NOT EXISTS display_name varchar(120) NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS role varchar(40) NOT NULL DEFAULT 'USUARIO',
      ADD COLUMN IF NOT EXISTS cargo varchar(120) NOT NULL DEFAULT 'Usuario',
      ADD COLUMN IF NOT EXISTS modules jsonb NOT NULL DEFAULT '[]'::jsonb`);
    await q.query("UPDATE sec_credentials SET display_name=username WHERE display_name=''");
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE sec_credentials
      DROP COLUMN IF EXISTS modules, DROP COLUMN IF EXISTS cargo, DROP COLUMN IF EXISTS role, DROP COLUMN IF EXISTS display_name`);
  }
}

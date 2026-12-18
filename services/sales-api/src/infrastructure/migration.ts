import type { MigrationInterface, QueryRunner } from "typeorm";
export class CreateSales1790000000002 implements MigrationInterface {
  name = "CreateSales1790000000002";
  async up(q: QueryRunner) {
    await q.query(`CREATE TABLE IF NOT EXISTS sales_orders (
id varchar PRIMARY KEY,"personaId" integer NOT NULL,documento varchar NOT NULL,
detalles jsonb NOT NULL,"totalCentimos" integer NOT NULL,estado varchar NOT NULL,
"requestId" varchar NOT NULL UNIQUE,fecha timestamptz NOT NULL)`);
  }
  async down(q: QueryRunner) {
    await q.query("DROP TABLE IF EXISTS sales_orders");
  }
}

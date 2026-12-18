import type { MigrationInterface, QueryRunner } from "typeorm";
export class CreatePeople1790000000001 implements MigrationInterface {
  name = "CreatePeople1790000000001";
  async up(q: QueryRunner) {
    await q.query(`CREATE TABLE IF NOT EXISTS people_persons (
id SERIAL PRIMARY KEY, "tipoDocumento" varchar NOT NULL, documento varchar NOT NULL UNIQUE,
nombre varchar NOT NULL,nombres varchar,"apellidoPaterno" varchar,"apellidoMaterno" varchar,
tipo varchar NOT NULL,email varchar NOT NULL,telefono varchar NOT NULL,direccion varchar,
roles jsonb NOT NULL DEFAULT '[]',estado varchar NOT NULL)`);
    await q.query(`CREATE TABLE IF NOT EXISTS people_roles (
id SERIAL PRIMARY KEY,codigo varchar NOT NULL UNIQUE,nombre varchar NOT NULL,
descripcion varchar NOT NULL,color varchar NOT NULL,estado varchar NOT NULL,sistema boolean NOT NULL)`);
    await q.query(`CREATE TABLE IF NOT EXISTS people_services (
id SERIAL PRIMARY KEY,"personaId" integer NOT NULL REFERENCES people_persons(id),
"tipoDocumento" varchar NOT NULL,documento varchar NOT NULL,nombre varchar NOT NULL,
tipo varchar NOT NULL,canal varchar NOT NULL,referencia varchar,monto numeric(12,2),
detalle varchar,fecha timestamptz NOT NULL,"atendidoPor" varchar NOT NULL)`);
    await q.query(`INSERT INTO people_roles(codigo,nombre,descripcion,color,estado,sistema)
VALUES('CLIENTE','Cliente','Cliente registrado','emerald','ACTIVO',true),
('USUARIO','Usuario Sistema','Acceso a sistema','amber','ACTIVO',true),
('PROVEEDOR','Proveedor','Proveedor comercial','teal','ACTIVO',true)
ON CONFLICT(codigo) DO NOTHING`);
  }
  async down(q: QueryRunner) {
    await q.query("DROP TABLE IF EXISTS people_services");
    await q.query("DROP TABLE IF EXISTS people_persons");
    await q.query("DROP TABLE IF EXISTS people_roles");
  }
}

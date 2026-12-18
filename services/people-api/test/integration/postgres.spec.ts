import { describe, it, expect } from "vitest";
import { makeDataSource } from "../../src/main/database.js";
import { SqlPeopleRepository } from "../../src/infrastructure/typeorm.js";
const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)("PostgreSQL real People", () => {
  it("aplica migración y guarda una persona", async () => {
    const db = makeDataSource(url!);
    await db.initialize();
    try {
      await db.runMigrations();
      const repo = new SqlPeopleRepository(db);
      const numero = String(Date.now()).slice(-8).padStart(8, "0");
      const saved = await repo.createPerson({
        tipoDocumento: "DNI",
        documento: numero,
        nombre: "Prueba",
        tipo: "NATURAL",
        email: "test@ejemplo.test",
        telefono: "999999999",
        roles: ["CLIENTE"],
      });
      expect((await repo.personByDocument(numero))?.id).toBe(saved.id);
    } finally {
      await db.destroy();
    }
  });
});

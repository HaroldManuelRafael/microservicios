import { describe, it, expect } from "vitest";
import { makeDataSource } from "../../src/main/database.js";
import { SqlOrderRepository } from "../../src/infrastructure/typeorm.js";
import { makeOrder } from "../../src/domain/order.js";
import { randomUUID } from "node:crypto";
const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)("PostgreSQL real Sales", () => {
  it("aplica migración y persiste un pedido", async () => {
    const db = makeDataSource(url!);
    await db.initialize();
    try {
      await db.runMigrations();
      const repo = new SqlOrderRepository(db);
      const id = randomUUID();
      const saved = await repo.save(
        makeOrder({
          id,
          personaId: 1,
          documento: "12345678",
          requestId: id,
          items: [
            {
              productId: "p1",
              sku: "M1",
              descripcion: "Mouse",
              cantidad: 2,
              precioUnitarioCentimos: 1500,
            },
          ],
        }),
      );
      expect((await repo.byId(saved.id))?.totalCentimos).toBe(3000);
    } finally {
      await db.destroy();
    }
  });
});

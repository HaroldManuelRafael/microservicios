import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { makeApp } from "../../src/presentation/app.js";
import type { OrderCases } from "../../src/application/orders.js";
describe("RED: rutas de Sales", () => {
  it("GET /api/ventas/pedidos devuelve lista", async () => {
    const cases = { list: vi.fn(async () => []) } as unknown as OrderCases;
    const res = await request(makeApp(cases)).get("/api/ventas/pedidos");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
  it("POST rechaza cantidades inválidas", async () => {
    const cases = {} as OrderCases;
    const res = await request(makeApp(cases))
      .post("/api/ventas/pedidos")
      .send({
        documento: "12345678",
        requestId: "op-1",
        items: [{ productId: "abc", cantidad: 0 }],
      });
    expect(res.status).toBe(422);
  });
});

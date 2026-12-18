import { describe, it, expect, vi } from "vitest";
import { OrderCases } from "../../src/application/orders.js";
import type { OrderRepository } from "../../src/domain/ports.js";
function repo(): OrderRepository {
  return {
    all: vi.fn(async () => []),
    byId: vi.fn(async () => null),
    byRequestId: vi.fn(async () => null),
    save: vi.fn(async (x) => x),
  };
}
describe("RED: registrar pedido", () => {
  it("valida cliente y producto desde sus microservicios", async () => {
    const r = repo();
    const people = {
      findByDocument: vi.fn(async () => ({
        id: 1,
        roles: ["CLIENTE"],
        estado: "ACTIVO",
      })),
    };
    const inventory = {
      getProduct: vi.fn(async () => ({
        id: "p1",
        sku: "M-1",
        name: "Mouse",
        price: "19.90",
        stock: 5,
      })),
    };
    const result = await new OrderCases(r, people, inventory).create({
      documento: "12345678",
      requestId: "op-1",
      items: [{ productId: "p1", cantidad: 2 }],
    });
    expect(result.totalCentimos).toBe(3980);
    expect(r.save).toHaveBeenCalledOnce();
  });
  it("rechaza si stock consultado es menor que cantidad", async () => {
    const cases = new OrderCases(
      repo(),
      {
        findByDocument: async () => ({
          id: 1,
          roles: ["CLIENTE"],
          estado: "ACTIVO",
        }),
      },

      {
        getProduct: async () => ({
          id: "p1",
          sku: "M",
          name: "Mouse",
          price: "1.00",
          stock: 1,
        }),
      },
    );
    await expect(
      cases.create({
        documento: "12345678",
        requestId: "op-2",
        items: [{ productId: "p1", cantidad: 3 }],
      }),
    ).rejects.toMatchObject({ status: 409 });
  });
});

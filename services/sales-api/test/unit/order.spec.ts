import { describe, it, expect } from "vitest";
import { makeOrder } from "../../src/domain/order.js";
describe("RED: cálculos de pedido", () => {
  const base = {
    id: "id-1",
    personaId: 7,
    documento: "12345678",
    requestId: "op-1",
  };
  it("calcula en céntimos sin coma flotante", () => {
    const o = makeOrder({
      ...base,
      items: [
        {
          productId: "p1",
          sku: "A",
          descripcion: "Mouse",
          cantidad: 2,
          precioUnitarioCentimos: 1990,
        },
      ],
    });
    expect(o.totalCentimos).toBe(3980);
    expect(o.estado).toBe("REGISTRADO");
  });
  it("rechaza cantidades no positivas", () => {
    expect(() =>
      makeOrder({
        ...base,
        items: [
          {
            productId: "p1",
            sku: "A",
            descripcion: "X",
            cantidad: 0,
            precioUnitarioCentimos: 200,
          },
        ],
      }),
    ).toThrow();
  });
});

import { randomUUID } from "node:crypto";
import { makeOrder, SalesError } from "../domain/order.js";
import type {
  OrderRepository,
  PeopleClient,
  InventoryClient,
} from "../domain/ports.js";
export interface CreateOrderInput {
  documento: string;
  requestId: string;
  items: { productId: string; cantidad: number }[];
}
export class OrderCases {
  constructor(
    private readonly repo: OrderRepository,
    private readonly people: PeopleClient,
    private readonly inventory: InventoryClient,
  ) {}
  list() {
    return this.repo.all();
  }
  async get(id: string) {
    const x = await this.repo.byId(id);
    if (!x) throw new SalesError(404, "Pedido no encontrado");
    return x;
  }
  async create(input: CreateOrderInput) {
    const existing = await this.repo.byRequestId(input.requestId);
    if (existing) {
      if (
        existing.documento !== input.documento ||
        JSON.stringify(
          existing.detalles.map((x) => [x.productId, x.cantidad]),
        ) !== JSON.stringify(input.items.map((x) => [x.productId, x.cantidad]))
      )
        throw new SalesError(409, "requestId reutilizado con datos diferentes");
      return existing;
    }
    const person = await this.people.findByDocument(input.documento);
    if (
      !person ||
      person.estado !== "ACTIVO" ||
      !person.roles.includes("CLIENTE")
    )
      throw new SalesError(
        422,
        "Cliente inexistente, inactivo o sin rol CLIENTE",
      );
    const items = [];
    for (const item of input.items) {
      const p = await this.inventory.getProduct(item.productId);
      if (!p) throw new SalesError(404, "Producto no encontrado");
      if (item.cantidad > p.stock)
        throw new SalesError(409, "Stock insuficiente al consultar");
      const cents = Math.round(Number(p.price) * 100);
      if (!Number.isSafeInteger(cents) || cents < 0)
        throw new SalesError(422, "Precio inválido");
      items.push({
        productId: p.id,
        sku: p.sku,
        descripcion: p.name,
        cantidad: item.cantidad,
        precioUnitarioCentimos: cents,
      });
    }
    return this.repo.save(
      makeOrder({
        id: randomUUID(),
        personaId: person.id,
        documento: input.documento,
        requestId: input.requestId,
        items,
      }),
    );
  }
}

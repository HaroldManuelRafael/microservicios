import type { PeopleClient, InventoryClient } from "../domain/ports.js";
export class HttpPeopleClient implements PeopleClient {
  constructor(private readonly base: string) {}
  async findByDocument(documento: string) {
    const res = await fetch(
      `${this.base}/api/personas/documento/${encodeURIComponent(documento)}`,
    );
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`People API HTTP ${res.status}`);
    return (await res.json()) as {
      id: number;
      roles: string[];
      estado: string;
    };
  }
}
export class HttpInventoryClient implements InventoryClient {
  constructor(private readonly base: string) {}
  async getProduct(id: string) {
    // Inventory API actual expone una lista, no GET /productos/:id.
    const res = await fetch(`${this.base}/api/inventario/productos`);
    if (!res.ok) throw new Error(`Inventory API HTTP ${res.status}`);
    const list = (await res.json()) as {
      id: string;
      sku: string;
      name: string;
      price: string | number;
      stock: number;
    }[];
    return list.find((x) => x.id === id) ?? null;
  }
}

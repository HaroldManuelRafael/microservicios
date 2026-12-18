import type { Order } from "./order.js";
export interface OrderRepository {
  all(): Promise<Order[]>;
  byId(id: string): Promise<Order | null>;
  byRequestId(requestId: string): Promise<Order | null>;
  save(order: Order): Promise<Order>;
}
export interface PeopleClient {
  findByDocument(
    documento: string,
  ): Promise<{ id: number; roles: string[]; estado: string } | null>;
}
export interface InventoryClient {
  getProduct(
    id: string,
  ): Promise<{
    id: string;
    sku: string;
    name: string;
    price: string | number;
    stock: number;
  } | null>;
}

import { EntitySchema, DataSource } from "typeorm";
import type { Order } from "../domain/order.js";
import type { OrderRepository } from "../domain/ports.js";
export const OrderRow = new EntitySchema({
  name: "sales_orders",
  tableName: "sales_orders",
  columns: {
    id: { type: String, primary: true },
    personaId: { type: Number },
    documento: { type: String },
    detalles: { type: "jsonb" },
    totalCentimos: { type: Number },
    estado: { type: String },
    requestId: { type: String, unique: true },
    fecha: { type: "timestamptz" },
  },
});
export class SqlOrderRepository implements OrderRepository {
  constructor(private readonly db: DataSource) {}
  private r() {
    return this.db.getRepository(OrderRow);
  }

  async all() {
    return (await this.r().find({
      order: { fecha: "DESC" },
    })) as unknown as Order[];
  }
  async byId(id: string) {
    return (await this.r().findOneBy({ id })) as unknown as Order | null;
  }
  async byRequestId(requestId: string) {
    return (await this.r().findOneBy({ requestId })) as unknown as Order | null;
  }
  async save(order: Order) {
    return (await this.r().save(order)) as unknown as Order;
  }
}

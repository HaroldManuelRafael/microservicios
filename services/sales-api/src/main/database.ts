import "reflect-metadata";
import { DataSource } from "typeorm";
import { OrderRow } from "../infrastructure/typeorm.js";
import { CreateSales1790000000002 } from "../infrastructure/migration.js";
export function makeDataSource(url: string) {
  return new DataSource({
    type: "postgres",
    url,
    entities: [OrderRow],
    migrations: [CreateSales1790000000002],
    synchronize: false,
  });
}

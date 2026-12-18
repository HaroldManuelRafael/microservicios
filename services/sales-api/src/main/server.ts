import "dotenv/config";
import { makeDataSource } from "./database.js";
import { SqlOrderRepository } from "../infrastructure/typeorm.js";
import {
  HttpPeopleClient,
  HttpInventoryClient,
} from "../infrastructure/http-clients.js";
import { OrderCases } from "../application/orders.js";
import { makeApp } from "../presentation/app.js";
const db = makeDataSource(process.env.DATABASE_URL ?? "");
await db.initialize();
const useCases = new OrderCases(
  new SqlOrderRepository(db),
  new HttpPeopleClient(process.env.PEOPLE_URL ?? "http://127.0.0.1:3030"),
  new HttpInventoryClient(process.env.INVENTORY_URL ?? "http://127.0.0.1:8000"),
);
makeApp(useCases).listen(Number(process.env.PORT || 3040), () =>
  console.log("Sales API:3040"),
);

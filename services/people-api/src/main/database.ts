import "reflect-metadata";
import { DataSource } from "typeorm";
import { entities } from "../infrastructure/typeorm.js";
import { CreatePeople1790000000001 } from "../infrastructure/migration.js";
export function makeDataSource(url: string) {
  return new DataSource({
    type: "postgres",
    url,
    entities,
    migrations: [CreatePeople1790000000001],
    synchronize: false,
    logging: false,
  });
}

import "reflect-metadata";
import { DataSource } from "typeorm";
import { CreateSecurityCore1796178793295 } from "./migrations/1796178793295-CreateSecurityCore.js";
import { AddCredentialProfile1796178793296 } from "./migrations/1796178793296-AddCredentialProfile.js";

export function createDataSource(url: string) {
  return new DataSource({
    type: "postgres",
    url,
    entities: [],
    migrations: [CreateSecurityCore1796178793295, AddCredentialProfile1796178793296],
    synchronize: false,
  });
}

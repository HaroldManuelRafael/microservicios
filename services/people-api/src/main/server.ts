import "dotenv/config";
import { makeDataSource } from "./database.js";
import { SqlPeopleRepository } from "../infrastructure/typeorm.js";
import { PeopleCases } from "../application/people.js";

import { RuleError } from "../domain/models.js";
import { makeApp } from "../presentation/app.js";
const db = makeDataSource(process.env.DATABASE_URL ?? "");
await db.initialize();
// Consulta de laboratorio: NO consulta RENIEC ni SUNAT.
const directory = {
  async lookup(_type: string, _number: string): Promise<{ nombre: string }> {
    throw new RuleError(501, "Consulta externa no disponible en laboratorio");
  },
};
makeApp(new PeopleCases(new SqlPeopleRepository(db), directory)).listen(
  Number(process.env.PORT || 3030),
  () => console.log("People API:3030"),
);

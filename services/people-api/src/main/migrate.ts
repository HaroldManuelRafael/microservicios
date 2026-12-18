import "dotenv/config";
import { makeDataSource } from "./database.js";
const db = makeDataSource(process.env.DATABASE_URL ?? "");
await db.initialize();
try {
  await db.runMigrations();
  console.log("People: migraciones aplicadas");
} finally {
  await db.destroy();
}

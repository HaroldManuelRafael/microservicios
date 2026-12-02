import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createDataSource } from "../../src/infrastructure/persistence/typeorm/data-source.js";
import { testUrl } from "../helpers/test-url.js";
const db = createDataSource(testUrl());
describe("Composition root Security", () => {
  beforeAll(async () => {
    await db.initialize();
    await db.runMigrations();
  });
  afterAll(async () => {
    if (db.isInitialized) await db.destroy();
  });
  it("conecta la aplicación real sin exponer las credenciales", async () => {
    process.env.INTERNAL_KEY ??= "a".repeat(64);
    process.env.JWT_SECRET ??= "b".repeat(64);
    process.env.ADMINISTRATION_URL ??= "http://127.0.0.1:3010";
    process.env.DATABASE_URL = testUrl();
    const { createApp } = await import("../../src/main/app.js");
    const app = createApp(db);
    expect((await request(app).get("/health")).body).toEqual({
      status: "ok",
      service: "security-api",
    });
    expect(
      (await request(app).post("/api/seguridad/credenciales").send({})).status,
    ).toBe(401);
  });
});

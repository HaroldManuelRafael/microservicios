import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDataSource } from "../../src/infrastructure/persistence/typeorm/data-source.js";
import { TypeOrmCredentialRepository } from "../../src/infrastructure/persistence/typeorm/repositories/typeorm-credential.repository.js";
import { Credential } from "../../src/domain/credentials/credential.js";
import { testUrl } from "../helpers/test-url.js";

const db = createDataSource(testUrl());
describe("TypeOrmCredentialRepository", () => {
  beforeAll(async () => {
    await db.initialize();
    await db.runMigrations();
  });
  beforeEach(async () => {
    await db.query("TRUNCATE sec_credentials");
  });
  afterAll(async () => {
    if (db.isInitialized) await db.destroy();
  });
  it("persiste, reprovisiona y elimina", async () => {
    const repo = new TypeOrmCredentialRepository(db);
    await repo.save(
      Credential.create({
        administrationUserId: 7,
        username: "admin",
        passwordHash: "hash1",
      }),
    );
    expect((await repo.findByUsername(" ADMIN "))?.administrationUserId).toBe(
      7,
    );
    await repo.save(
      Credential.create({
        administrationUserId: 7,
        username: "admin",
        passwordHash: "hash2",
      }),
    );
    expect((await repo.findByUserId(7))?.passwordHash).toBe("hash2");
    await repo.deleteByUserId(7);
    expect(await repo.findByUserId(7)).toBeNull();
  });
});

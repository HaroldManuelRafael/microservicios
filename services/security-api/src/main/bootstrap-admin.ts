import "dotenv/config";
import { z } from "zod";
import { CreateCredentialUseCase } from "../application/auth/create-credential.use-case.js";
import { Credential } from "../domain/credentials/credential.js";
import { BcryptPasswordHasher } from "../infrastructure/crypto/bcrypt-password.hasher.js";
import { createDataSource } from "../infrastructure/persistence/typeorm/data-source.js";
import { TypeOrmCredentialRepository } from "../infrastructure/persistence/typeorm/repositories/typeorm-credential.repository.js";

const config = z.object({
  DATABASE_URL: z.string().url(),
  BOOTSTRAP_ADMIN_ID: z.coerce.number().int().positive(),
  BOOTSTRAP_ADMIN_USERNAME: z.string().trim().min(3).max(80),
  BOOTSTRAP_ADMIN_PASSWORD: z.string().min(12).max(72),
  BOOTSTRAP_ADMIN_NAME: z.string().trim().min(1).max(120).default("Administrador"),
}).parse(process.env);

const db = createDataSource(config.DATABASE_URL);
try {
  await db.initialize();
  await db.runMigrations();
  const repository = new TypeOrmCredentialRepository(db);
  if (await repository.count() !== 0) {
    throw new Error("Bootstrap cancelado: ya existen credenciales. El comando solo crea el primer usuario.");
  }
  await new CreateCredentialUseCase(repository, new BcryptPasswordHasher()).execute({
    administrationUserId: config.BOOTSTRAP_ADMIN_ID,
    usuario: config.BOOTSTRAP_ADMIN_USERNAME,
    password: config.BOOTSTRAP_ADMIN_PASSWORD,
    displayName: config.BOOTSTRAP_ADMIN_NAME,
  });
  const saved = await repository.findByUserId(config.BOOTSTRAP_ADMIN_ID);
  if (!saved) throw new Error("No se pudo verificar el usuario bootstrap creado.");
  await repository.save(Credential.rehydrate({
    administrationUserId: saved.administrationUserId,
    username: saved.username,
    passwordHash: saved.passwordHash,
    isActive: true,
    displayName: config.BOOTSTRAP_ADMIN_NAME,
    role: "ADMIN",
    cargo: "Administrador General",
    modules: ["01", "02", "03", "04", "05", "06"],
  }));
  console.log(`Usuario administrador inicial creado: ${saved.username}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Bootstrap falló");
  process.exitCode = 1;
} finally {
  if (db.isInitialized) await db.destroy();
}

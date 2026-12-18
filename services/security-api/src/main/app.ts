import express from "express";
import type { DataSource } from "typeorm";
import { TypeOrmCredentialRepository } from "../infrastructure/persistence/typeorm/repositories/typeorm-credential.repository.js";
import { BcryptPasswordHasher } from "../infrastructure/crypto/bcrypt-password.hasher.js";
import { CreateCredentialUseCase } from "../application/auth/create-credential.use-case.js";
import { ChangePasswordUseCase } from "../application/auth/change-password.use-case.js";
import { DeleteCredentialUseCase } from "../application/auth/delete-credential.use-case.js";

import { credentialRouter } from "../presentation/http/credential.routes.js";
import { internalOnly } from "../presentation/http/internal-only.js";
import { errorHandler } from "../presentation/http/error-handler.js";
import { authRouter } from "../presentation/http/auth.routes.js";
import { LoginUseCase } from "../application/auth/login.use-case.js";
import { env } from "./env.js";
export function createApp(db: DataSource) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "32kb" }));
  const repo = new TypeOrmCredentialRepository(db);
  const hasher = new BcryptPasswordHasher();
  app.get("/health", (_req, res) =>
    res.json({ status: "ok", service: "security-api" }),
  );
  app.use(
    "/api/seguridad",
    authRouter(new LoginUseCase(repo, hasher, env.JWT_SECRET, env.JWT_ISSUER, env.JWT_EXPIRES_IN as NonNullable<import("jsonwebtoken").SignOptions["expiresIn"]>)),
  );
  app.use(
    "/api/seguridad",
    credentialRouter(new CreateCredentialUseCase(repo, hasher), new ChangePasswordUseCase(repo, hasher), new DeleteCredentialUseCase(repo), internalOnly(env.INTERNAL_KEY)),
  );
  app.use(errorHandler);
  return app;
}

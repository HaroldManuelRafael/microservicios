import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { InMemoryCredentialRepository } from "../helpers/in-memory-credential.repository.js";
import { CreateCredentialUseCase } from "../../src/application/auth/create-credential.use-case.js";
import { ChangePasswordUseCase } from "../../src/application/auth/change-password.use-case.js";
import { DeleteCredentialUseCase } from "../../src/application/auth/delete-credential.use-case.js";
import { credentialRouter } from "../../src/presentation/http/credential.routes.js";
import { internalOnly } from "../../src/presentation/http/internal-only.js";
import { errorHandler } from "../../src/presentation/http/error-handler.js";

describe("Security HTTP interno", () => {
  it("protege las credenciales", async () => {
    const repo = new InMemoryCredentialRepository();
    const passwords = { hash: async () => "hash", verify: async () => true };
    const app = express();
    app.use(express.json());
    app.use(
      "/api/seguridad",
      credentialRouter(
        new CreateCredentialUseCase(repo, passwords),
        new ChangePasswordUseCase(repo, passwords),
        new DeleteCredentialUseCase(repo),
        internalOnly("test-key"),
      ),
    );
    app.use(errorHandler);
    const url = "/api/seguridad/credenciales";
    const body = {
      administrationUserId: 7,
      usuario: "admin",
      password: "Clase12345",
    };
    expect((await request(app).post(url).send(body)).status).toBe(401);
    const res = await request(app)
      .post(url)
      .set("x-internal-key", "test-key")
      .send(body);
    expect(res.status).toBe(201);
    expect(res.body).not.toHaveProperty("passwordHash");
    expect(
      (
        await request(app)
          .put(url + "/7")
          .set("x-internal-key", "test-key")
          .send({ password: "Otra12345" })
      ).status,
    ).toBe(204);
    expect(
      (
        await request(app)
          .delete(url + "/7")
          .set("x-internal-key", "test-key")
      ).status,
    ).toBe(204);

    expect(await repo.findByUserId(7)).toBeNull();
  });
});

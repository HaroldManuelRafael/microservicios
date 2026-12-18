import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { LoginUseCase } from "../../src/application/auth/login.use-case.js";
import { Credential } from "../../src/domain/credentials/credential.js";
import { authRouter } from "../../src/presentation/http/auth.routes.js";
import { errorHandler } from "../../src/presentation/http/error-handler.js";
import { InMemoryCredentialRepository } from "../helpers/in-memory-credential.repository.js";

const secret = "a-test-jwt-secret-with-more-than-32-characters";

function app(active = true) {
  const repository = new InMemoryCredentialRepository();
  void repository.save(Credential.rehydrate({
    administrationUserId: 1,
    username: "admin",
    passwordHash: "hash:ValidPassword123",
    isActive: active,
    displayName: "Admin Prueba",
    role: "ADMIN",
    cargo: "Administrador General",
    modules: ["01", "02"],
  }));
  const hasher = {
    hash: async (value: string) => `hash:${value}`,
    verify: async (value: string, hash: string) => hash === `hash:${value}`,
  };
  const api = express();
  api.use(express.json());
  api.use("/api/seguridad", authRouter(new LoginUseCase(repository, hasher, secret)));
  api.use(errorHandler);
  return api;
}

describe("POST /api/seguridad/auth/login", () => {
  it("devuelve el usuario y JWT firmado para credenciales válidas", async () => {
    const response = await request(app()).post("/api/seguridad/auth/login").send({ usuario: "ADMIN", password: "ValidPassword123" });
    expect(response.status).toBe(200);
    expect(response.body.usuario).toEqual({ id: 1, nombre: "Admin Prueba", usuario: "admin", rol: "ADMIN", cargo: "Administrador General", modulos: ["01", "02"] });
    const payload = jwt.verify(response.body.token, secret, { issuer: "sigma-security-api", algorithms: ["HS256"] }) as jwt.JwtPayload;
    expect(payload.sub).toBe("1");
    expect(payload.role).toBe("ADMIN");
    expect(payload.exp).toBeTypeOf("number");
  });

  it("rechaza contraseña inválida o usuario inactivo", async () => {
    expect((await request(app()).post("/api/seguridad/auth/login").send({ usuario: "admin", password: "wrong" })).status).toBe(401);
    expect((await request(app(false)).post("/api/seguridad/auth/login").send({ usuario: "admin", password: "ValidPassword123" })).status).toBe(401);
  });

  it("valida la forma del request", async () => {
    const response = await request(app()).post("/api/seguridad/auth/login").send({ usuario: "", password: "" });
    expect(response.status).toBe(400);
  });
});

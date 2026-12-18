import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { makeApp } from "../../src/presentation/app.js";
import { PeopleCases } from "../../src/application/people.js";
import { RuleError } from "../../src/domain/models.js";
describe("RED: rutas compatibles con Angular", () => {
  it("GET /api/personas devuelve arreglo", async () => {
    const cases = {
      listPeople: vi.fn(async () => []),
    } as unknown as PeopleCases;
    const r = await request(makeApp(cases)).get("/api/personas");
    expect(r.status).toBe(200);
    expect(r.body).toEqual([]);
  });
  it("GET /api/consultas entrega error explícito", async () => {
    const cases = {
      consult: vi.fn(async () => {
        throw new RuleError(
          501,
          "Consulta externa no disponible en laboratorio",
        );
      }),
    } as unknown as PeopleCases;
    const r = await request(makeApp(cases)).get("/api/consultas/DNI/12345678");
    expect(r.status).toBe(501);
    expect(r.body.message).toContain("no disponible");
  });
});

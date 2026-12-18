import { describe, it, expect, vi } from "vitest";
import { PeopleCases } from "../../src/application/people.js";
import type { PeopleRepository } from "../../src/domain/ports.js";
const sample = {
  tipoDocumento: "DNI" as const,
  documento: "12345678",
  nombre: "Ana Perez",
  tipo: "NATURAL" as const,
  email: "ana@ejemplo.test",
  telefono: "999999999",
  roles: ["CLIENTE"],
};
function fake(): PeopleRepository {
  return {
    persons: vi.fn(async () => []),
    personByDocument: vi.fn(async () => null),
    personById: vi.fn(async () => null),
    createPerson: vi.fn(async (x) => ({ ...x, id: 1, estado: "ACTIVO" })),
    updateRoles: vi.fn(async () => null),
    roles: vi.fn(async () => [
      {
        id: 1,
        codigo: "CLIENTE",
        nombre: "Cliente",
        descripcion: "",
        color: "emerald",
        estado: "ACTIVO",
        sistema: true,
      },
    ]),
    createRole: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
    services: vi.fn(),
    createService: vi.fn(),
  } as PeopleRepository;
}
describe("RED: casos de uso", () => {
  it("crea persona si rol existe y documento es nuevo", async () => {
    const repo = fake();
    const cases = new PeopleCases(repo, {
      lookup: async () => ({ nombre: "SIMULADO" }),
    });
    expect((await cases.createPerson(sample)).id).toBe(1);
    expect(repo.createPerson).toHaveBeenCalledOnce();
  });
  it("rechaza documento duplicado", async () => {
    const repo = fake();
    vi.mocked(repo.personByDocument).mockResolvedValue({
      ...sample,
      id: 1,
      estado: "ACTIVO",
    });
    await expect(
      new PeopleCases(repo, {
        lookup: async () => ({ nombre: "SIMULADO" }),
      }).createPerson(sample),
    ).rejects.toMatchObject({ status: 409 });
  });
});

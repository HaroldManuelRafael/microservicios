import { describe, it, expect } from "vitest";
import { validatePerson, RuleError } from "../../src/domain/models.js";
const basic = {
  tipoDocumento: "DNI" as const,
  documento: "12345678",
  nombre: "Ana Perez",
  tipo: "NATURAL" as const,
  email: "ana@ejemplo.test",
  telefono: "999999999",
  roles: ["CLIENTE"],
};
describe("RED: reglas de persona", () => {
  it("normaliza documento y elimina roles repetidos", () => {
    const p = validatePerson({
      ...basic,
      documento: " 12345678 ",
      roles: ["CLIENTE", "CLIENTE"],
    });
    expect(p.documento).toBe("12345678");
    expect(p.roles).toEqual(["CLIENTE"]);
  });
  it("rechaza DNI incorrecto", () => {
    expect(() => validatePerson({ ...basic, documento: "12" })).toThrow(
      RuleError,
    );
  });
});

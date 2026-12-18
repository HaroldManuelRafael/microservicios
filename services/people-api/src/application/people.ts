import { RuleError, validatePerson } from "../domain/models.js";
import type { NewPerson, RoleData, NewService } from "../domain/models.js";
import type { PeopleRepository, DocumentLookup } from "../domain/ports.js";
export class PeopleCases {
  constructor(
    private readonly repo: PeopleRepository,
    private readonly directory: DocumentLookup,
  ) {}
  listPeople() {
    return this.repo.persons();
  }
  async createPerson(input: NewPerson) {
    const clean = validatePerson(input);
    if (await this.repo.personByDocument(clean.documento))
      throw new RuleError(409, "Documento ya registrado");
    const roles = await this.repo.roles();
    if (
      clean.roles.some(
        (code) =>
          !roles.some((r) => r.codigo === code && r.estado === "ACTIVO"),
      )
    )
      throw new RuleError(422, "Rol inválido o inactivo");
    return this.repo.createPerson(clean);
  }
  async byDocument(doc: string) {
    const person = await this.repo.personByDocument(doc);
    if (!person) throw new RuleError(404, "Persona no encontrada");
    return person;
  }
  async changeRoles(id: number, roles: string[]) {
    const catalog = await this.repo.roles();
    if (
      roles.some(
        (code) =>
          !catalog.some((r) => r.codigo === code && r.estado === "ACTIVO"),
      )
    )
      throw new RuleError(422, "Rol inválido");
    const person = await this.repo.updateRoles(id, [...new Set(roles)]);
    if (!person) throw new RuleError(404, "Persona no encontrada");
    return person;
  }
  listRoles() {
    return this.repo.roles();
  }
  async createRole(data: RoleData) {
    const list = await this.repo.roles();
    const code = data.codigo.trim().toUpperCase();
    if (list.some((r) => r.codigo === code))
      throw new RuleError(409, "Rol duplicado");
    return this.repo.createRole({ ...data, codigo: code });
  }
  async updateRole(id: number, data: RoleData) {
    const existing = (await this.repo.roles()).find((r) => r.id === id);
    if (!existing) throw new RuleError(404, "Rol no encontrado");
    if (existing.sistema && data.estado === "INACTIVO")
      throw new RuleError(409, "Rol de sistema protegido");
    const role = await this.repo.updateRole(id, {
      ...data,
      codigo: data.codigo.trim().toUpperCase(),
    });
    if (!role) throw new RuleError(404, "Rol no encontrado");
    return role;
  }
  async deleteRole(id: number) {
    const result = await this.repo.deleteRole(id);
    if (result === "blocked")
      throw new RuleError(409, "Rol protegido o asignado");
    if (result === "not-found") throw new RuleError(404, "Rol no encontrado");
  }
  listServices() {
    return this.repo.services();
  }
  async recordService(input: NewService, operator: string) {
    const person = await this.repo.personById(input.personaId);
    if (!person) throw new RuleError(404, "Persona no encontrada");
    if (!operator.trim()) throw new RuleError(401, "Operador requerido");
    if (input.monto !== undefined && input.monto < 0)
      throw new RuleError(422, "Monto inválido");
    return this.repo.createService(input, person, operator);
  }
  consult(type: string, number: string) {
    return this.directory.lookup(type, number);
  }
}

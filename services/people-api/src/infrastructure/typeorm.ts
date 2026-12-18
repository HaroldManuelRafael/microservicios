import { EntitySchema, DataSource } from "typeorm";
import type { Person, Role, ServiceRecord } from "../domain/models.js";
import type { PeopleRepository } from "../domain/ports.js";
const base = (name: string, columns: Record<string, unknown>) =>
  new EntitySchema({
    name,
    tableName: name,
    columns: columns as any,
  });
export const PersonRow = base("people_persons", {
  id: { type: Number, primary: true, generated: true },
  tipoDocumento: { type: String },
  documento: { type: String, unique: true },
  nombre: { type: String },
  nombres: { type: String, nullable: true },
  apellidoPaterno: { type: String, nullable: true },
  apellidoMaterno: { type: String, nullable: true },
  tipo: { type: String },
  email: { type: String },
  telefono: { type: String },
  direccion: { type: String, nullable: true },
  roles: { type: "jsonb" },
  estado: { type: String },
});
export const RoleRow = base("people_roles", {
  id: { type: Number, primary: true, generated: true },
  codigo: { type: String, unique: true },
  nombre: { type: String },
  descripcion: { type: String },
  color: { type: String },
  estado: { type: String },
  sistema: { type: Boolean },
});
export const ServiceRow = base("people_services", {
  id: { type: Number, primary: true, generated: true },
  personaId: { type: Number },
  tipoDocumento: { type: String },
  documento: { type: String },
  nombre: { type: String },
  tipo: { type: String },
  canal: { type: String },
  referencia: { type: String, nullable: true },
  monto: { type: "numeric", precision: 12, scale: 2, nullable: true },
  detalle: { type: String, nullable: true },
  fecha: { type: "timestamptz" },
  atendidoPor: { type: String },
});
export const entities = [PersonRow, RoleRow, ServiceRow];
export class SqlPeopleRepository implements PeopleRepository {
  constructor(private readonly db: DataSource) {}
  private p() {
    return this.db.getRepository(PersonRow);
  }
  private r() {
    return this.db.getRepository(RoleRow);
  }
  private s() {
    return this.db.getRepository(ServiceRow);
  }
  async persons() {
    return (await this.p().find()) as unknown as Person[];
  }
  async personByDocument(doc: string) {
    return (await this.p().findOneBy({
      documento: doc,
    })) as unknown as Person | null;
  }
  async personById(id: number) {
    return (await this.p().findOneBy({ id })) as unknown as Person | null;
  }
  async createPerson(data: Omit<Person, "id" | "estado">) {
    return (await this.p().save({
      ...data,
      estado: "ACTIVO",
    })) as unknown as Person;
  }
  async updateRoles(id: number, roles: string[]) {
    await this.p().update({ id }, { roles });
    return this.personById(id);
  }
  async roles() {
    return (await this.r().find()) as unknown as Role[];
  }
  async createRole(data: Omit<Role, "id" | "sistema">) {
    return (await this.r().save({
      ...data,
      sistema: false,
    })) as unknown as Role;
  }
  async updateRole(id: number, data: Omit<Role, "id" | "sistema">) {
    await this.r().update({ id }, data);
    return (await this.r().findOneBy({ id })) as unknown as Role | null;
  }
  async deleteRole(id: number): Promise<"ok" | "not-found" | "blocked"> {
    const role = await this.r().findOneBy({ id });
    if (!role) return "not-found";
    const row = role as any;
    if (row.sistema) return "blocked";
    const rows = await this.p().find();
    if (rows.some((p: any) => p.roles.includes(row.codigo))) return "blocked";
    await this.r().delete({ id });
    return "ok";
  }
  async services() {
    return (await this.s().find({
      order: { id: "DESC" },
    })) as unknown as ServiceRecord[];
  }
  async createService(data: any, person: Person, operator: string) {
    return (await this.s().save({
      ...data,
      tipoDocumento: person.tipoDocumento,
      documento: person.documento,
      nombre: person.nombre,
      fecha: new Date().toISOString(),
      atendidoPor: operator,
    })) as unknown as ServiceRecord;
  }
}

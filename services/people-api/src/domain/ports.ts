import type {
  Person,
  NewPerson,
  Role,
  RoleData,
  ServiceRecord,
  NewService,
} from "./models.js";
export interface PeopleRepository {
  persons(): Promise<Person[]>;
  personByDocument(doc: string): Promise<Person | null>;
  personById(id: number): Promise<Person | null>;
  createPerson(data: NewPerson): Promise<Person>;
  updateRoles(id: number, roles: string[]): Promise<Person | null>;
  roles(): Promise<Role[]>;
  createRole(data: RoleData): Promise<Role>;
  updateRole(id: number, data: RoleData): Promise<Role | null>;
  deleteRole(id: number): Promise<"ok" | "not-found" | "blocked">;
  services(): Promise<ServiceRecord[]>;
  createService(
    data: NewService,
    person: Person,
    operator: string,
  ): Promise<ServiceRecord>;
}
export interface DocumentLookup {
  lookup(
    kind: string,
    number: string,
  ): Promise<{ nombre: string; direccion?: string }>;
}

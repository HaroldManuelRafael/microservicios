export type PersonKind = "NATURAL" | "JURIDICA";
export type DocumentKind = "DNI" | "CE" | "RUC";
export type PersonStatus = "ACTIVO" | "INACTIVO";
export type RoleColor =
  | "emerald"
  | "amber"
  | "blue"
  | "violet"
  | "rose"
  | "sky"
  | "teal"
  | "slate";
export type ServiceKind =
  | "VENTA"
  | "NOTA_CREDITO"
  | "NOTA_DEBITO"
  | "CONSULTA"
  | "RECLAMO";
export type Channel = "PRESENCIAL" | "TELEFONICO" | "VIRTUAL";
export interface Person {
  id: number;
  tipoDocumento: DocumentKind;
  documento: string;
  nombre: string;
  nombres?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  tipo: PersonKind;
  email: string;
  telefono: string;
  direccion?: string;
  roles: string[];
  estado: PersonStatus;
}
export type NewPerson = Omit<Person, "id" | "estado">;
export interface Role {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  color: RoleColor;
  estado: PersonStatus;
  sistema: boolean;
}
export type RoleData = Pick<
  Role,
  "codigo" | "nombre" | "descripcion" | "color" | "estado"
>;
export interface ServiceRecord {
  id: number;
  personaId: number;
  tipoDocumento: DocumentKind;
  documento: string;
  nombre: string;
  tipo: ServiceKind;
  canal: Channel;
  referencia?: string;
  monto?: number;
  detalle?: string;
  fecha: string;
  atendidoPor: string;
}
export type NewService = Pick<ServiceRecord, "personaId" | "tipo" | "canal"> &
  Partial<Pick<ServiceRecord, "referencia" | "monto" | "detalle">>;
export class RuleError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export function validatePerson(input: NewPerson): NewPerson {
  const documento = input.documento.trim();
  if (!documento || !input.nombre.trim())
    throw new RuleError(422, "Documento y nombre requeridos");
  if (input.tipoDocumento === "DNI" && !/^\d{8}$/.test(documento))
    throw new RuleError(422, "DNI debe tener 8 dígitos");
  if (input.tipoDocumento === "RUC" && !/^\d{11}$/.test(documento))
    throw new RuleError(422, "RUC debe tener 11 dígitos");
  if (input.tipoDocumento === "CE" && !/^[A-Za-z0-9]{6,12}$/.test(documento))
    throw new RuleError(422, "CE inválido");
  if (input.tipoDocumento === "RUC" && input.tipo !== "JURIDICA")
    throw new RuleError(422, "RUC requiere persona jurídica");
  return {
    ...input,
    documento,
    nombre: input.nombre.trim(),
    roles: [...new Set(input.roles)],
  };
}

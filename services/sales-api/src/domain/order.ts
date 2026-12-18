export type OrderStatus = "REGISTRADO" | "CANCELADO";
export interface OrderLine {
  productId: string;
  sku: string;
  descripcion: string;
  cantidad: number;
  precioUnitarioCentimos: number;
  subtotalCentimos: number;
}
export interface Order {
  id: string;
  personaId: number;
  documento: string;
  detalles: OrderLine[];
  totalCentimos: number;
  estado: OrderStatus;
  requestId: string;
  fecha: string;
}
export class SalesError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export function makeOrder(input: {
  id: string;
  personaId: number;
  documento: string;
  requestId: string;
  items: {
    productId: string;
    sku: string;
    descripcion: string;
    cantidad: number;
    precioUnitarioCentimos: number;
  }[];
  fecha?: string;
}): Order {
  if (
    input.personaId <= 0 ||
    !input.requestId.trim() ||
    input.items.length === 0
  )
    throw new SalesError(422, "Persona, idempotencia y productos requeridos");
  const detalles = input.items.map((line) => {
    if (
      !Number.isInteger(line.cantidad) ||
      line.cantidad <= 0 ||
      !Number.isInteger(line.precioUnitarioCentimos) ||
      line.precioUnitarioCentimos < 0
    )
      throw new SalesError(422, "Cantidad o precio inválido");
    return {
      ...line,
      subtotalCentimos: line.cantidad * line.precioUnitarioCentimos,
    };
  });
  return {
    id: input.id,
    personaId: input.personaId,
    documento: input.documento,
    detalles,
    totalCentimos: detalles.reduce((acc, x) => acc + x.subtotalCentimos, 0),
    estado: "REGISTRADO",
    requestId: input.requestId,
    fecha: input.fecha ?? new Date().toISOString(),
  };
}

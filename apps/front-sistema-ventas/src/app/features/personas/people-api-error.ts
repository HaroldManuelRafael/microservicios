import { HttpErrorResponse } from '@angular/common/http';

export class PeopleApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'PeopleApiError';
  }
}

export function normalizePeopleError(error: unknown): PeopleApiError {
  if (error instanceof PeopleApiError) return error;
  if (!(error instanceof HttpErrorResponse)) {
    return new PeopleApiError(0, 'No se pudo conectar con People API.');
  }
  const body = error.error as { message?: unknown; code?: unknown; errors?: unknown } | null;
  const message = typeof body?.message === 'string'
    ? body.message
    : error.status === 0
      ? 'No se pudo conectar con People API.'
      : 'La solicitud no pudo completarse.';
  return new PeopleApiError(
    error.status,
    message,
    typeof body?.code === 'string' ? body.code : undefined,
    body?.errors,
  );
}

export function peopleErrorMessage(error: unknown, fallback: string): string {
  const normalized = normalizePeopleError(error);
  if (normalized.status === 0) return 'People API no está disponible. Verifique que el servicio esté activo e intente nuevamente.';
  if (normalized.status === 501) return 'La consulta externa de documentos aún no está disponible. Puede completar los datos manualmente.';
  if (normalized.status === 409) return normalized.message || 'El registro entra en conflicto con datos existentes.';
  if (normalized.status === 422 || normalized.status === 400) return normalized.message || 'Revise los datos ingresados.';
  return normalized.message || fallback;
}

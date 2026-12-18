import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ItemComprobante {
  code: string;
  description: string;
  quantity: number;
  net_unit_cents: number;
}

export interface CrearComprobante {
  type: '01';
  series: string;
  number: number;
  customer_document: string;
  customer_name: string;
  items: ItemComprobante[];
}

export interface Comprobante extends CrearComprobante {
  id: string;
  status: string;
  total_cents: number;
  [key: string]: unknown;
}

export class BillingApiError extends Error {
  constructor(readonly status: number, message: string, readonly details?: unknown) {
    super(message);
    this.name = 'BillingApiError';
  }
}

@Injectable({ providedIn: 'root' })
export class FacturacionApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/facturacion/comprobantes`;

  crearComprobante(body: CrearComprobante): Observable<Comprobante> {
    return this.http.post<Comprobante>(this.base, body).pipe(catchError((e) => this.error(e)));
  }

  obtenerComprobante(id: string): Observable<Comprobante> {
    return this.http.get<Comprobante>(`${this.base}/${encodeURIComponent(id)}`).pipe(catchError((e) => this.error(e)));
  }

  enviarComprobante(id: string): Observable<Comprobante> {
    return this.http.post<Comprobante>(`${this.base}/${encodeURIComponent(id)}/enviar`, {}).pipe(catchError((e) => this.error(e)));
  }

  private error(error: unknown) {
    const response = error instanceof HttpErrorResponse ? error : null;
    const body = response?.error;
    const detail = body?.message ?? body?.error ?? body?.detail ?? response?.message ?? 'No se pudo completar la operación de facturación.';
    return throwError(() => new BillingApiError(response?.status ?? 0, String(detail), body?.errors));
  }
}

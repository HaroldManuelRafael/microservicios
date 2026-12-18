import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ProductoInventario {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
}

export interface CrearProductoInventario {
  sku: string;
  name: string;
  price: number;
}

export type TipoMovimientoInventario = 'IN' | 'OUT';

export interface CrearMovimientoInventario {
  product_id: string;
  kind: TipoMovimientoInventario;
  quantity: number;
  request_id: string;
}

export interface MovimientoInventario extends CrearMovimientoInventario {
  id: string;
}

export class InventoryApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'InventoryApiError';
  }
}

@Injectable({ providedIn: 'root' })
export class SuministrosApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/inventario`;

  listarProductos(): Observable<ProductoInventario[]> {
    return this.http.get<ProductoInventario[]>(`${this.base}/productos`).pipe(catchError((e) => this.error(e)));
  }

  crearProducto(body: CrearProductoInventario): Observable<ProductoInventario> {
    return this.http.post<ProductoInventario>(`${this.base}/productos`, body).pipe(catchError((e) => this.error(e)));
  }

  registrarMovimiento(body: CrearMovimientoInventario): Observable<MovimientoInventario> {
    return this.http.post<MovimientoInventario>(`${this.base}/movimientos`, body).pipe(catchError((e) => this.error(e)));
  }

  private error(error: unknown) {
    const response = error instanceof HttpErrorResponse ? error : null;
    const detail = response?.error?.detail ?? response?.error?.message ?? response?.message ?? 'No se pudo completar la operación de inventario.';
    return throwError(() => new InventoryApiError(response?.status ?? 0, String(detail)));
  }
}

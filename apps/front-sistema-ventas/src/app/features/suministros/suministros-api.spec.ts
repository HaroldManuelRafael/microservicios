import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SuministrosApi } from './suministros-api';

describe('SuministrosApi', () => {
  let api: SuministrosApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(SuministrosApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lista y crea productos con el contrato de Inventario', () => {
    api.listarProductos().subscribe((rows) => expect(rows[0].stock).toBe(3));
    http.expectOne('/api/inventario/productos').flush([{ id: 'p1', sku: 'A', name: 'Pieza', price: 10, stock: 3 }]);
    api.crearProducto({ sku: 'B', name: 'Otra pieza', price: 2.5 }).subscribe((product) => expect(product.id).toBe('p2'));
    const request = http.expectOne('/api/inventario/productos');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ sku: 'B', name: 'Otra pieza', price: 2.5 });
    request.flush({ id: 'p2', sku: 'B', name: 'Otra pieza', price: 2.5, stock: 0 }, { status: 201, statusText: 'Created' });
  });

  it('registra movimientos y traduce errores de dominio', () => {
    api.registrarMovimiento({ product_id: 'p1', kind: 'OUT', quantity: 2, request_id: 'req-1' })
      .subscribe({ error: (error) => { expect(error.status).toBe(409); expect(error.message).toBe('Stock insuficiente'); } });
    const request = http.expectOne('/api/inventario/movimientos');
    expect(request.request.method).toBe('POST');
    request.flush({ detail: 'Stock insuficiente' }, { status: 409, statusText: 'Conflict' });
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RolesApi } from './roles-api';

describe('RolesApi', () => {
  let api: RolesApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(RolesApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lista, crea, actualiza y elimina roles contra el catálogo real', () => {
    api.listar().subscribe((roles) => expect(roles[0].codigo).toBe('CLIENTE'));
    http.expectOne('/api/roles').flush([{ id: 1, codigo: 'CLIENTE' }]);
    const dto = { codigo: 'DISTRIBUIDOR', nombre: 'Distribuidor', descripcion: '', color: 'teal' as const, estado: 'ACTIVO' as const };
    api.crear(dto).subscribe((role) => expect(role.id).toBe(2));
    let req = http.expectOne('/api/roles');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 2, ...dto }, { status: 201, statusText: 'Created' });
    api.actualizar(2, dto).subscribe((role) => expect(role.nombre).toBe('Distribuidor'));
    req = http.expectOne('/api/roles/2');
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 2, ...dto });
    api.eliminar(2).subscribe();
    req = http.expectOne('/api/roles/2');
    expect(req.request.method).toBe('DELETE');
    req.flush({ ok: true });
  });
});

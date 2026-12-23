import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AtencionesApi } from './atenciones-api';

describe('AtencionesApi', () => {
  let api: AtencionesApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(AtencionesApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('lista atenciones reales y registra el operador autenticado en el header definido por API', () => {
    api.listar().subscribe((rows) => expect(rows).toHaveLength(0));
    http.expectOne('/api/atenciones').flush([]);
    api.registrar({ personaId: 4, tipo: 'CONSULTA', canal: 'VIRTUAL' }, 'ana@empresa.test').subscribe((row) => expect(row.atendidoPor).toBe('Ana Pérez'));
    const req = http.expectOne('/api/atenciones');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('x-demo-operator')).toBe('ana@empresa.test');
    req.flush({ id: 10, personaId: 4, tipoDocumento: 'DNI', documento: '12345678', nombre: 'Ada', tipo: 'CONSULTA', canal: 'VIRTUAL', fecha: '2026-01-01T00:00:00Z', atendidoPor: 'Ana Pérez' }, { status: 201, statusText: 'Created' });
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PersonasApi } from './personas-api';

describe('PersonasApi', () => {
  let api: PersonasApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(PersonasApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('usa People API para listar, crear, buscar y cambiar roles', () => {
    api.listar().subscribe((rows) => expect(rows).toHaveLength(1));
    http.expectOne('/api/personas').flush([{ id: 1 }]);

    const persona = { tipoDocumento: 'DNI' as const, documento: '12345678', nombre: 'Ada Lovelace', tipo: 'NATURAL' as const, email: 'ada@example.test', telefono: '999999999', roles: ['CLIENTE'] };
    api.crear(persona).subscribe((row) => expect(row.id).toBe(2));
    const create = http.expectOne('/api/personas');
    expect(create.request.method).toBe('POST');
    create.flush({ id: 2, ...persona, estado: 'ACTIVO' }, { status: 201, statusText: 'Created' });

    api.buscarPorDocumento('20123456789').subscribe((row) => expect(row.documento).toBe('20123456789'));
    expect(http.expectOne('/api/personas/documento/20123456789').request.method).toBe('GET');

    api.actualizarRoles(2, ['CLIENTE', 'PROVEEDOR']).subscribe((row) => expect(row.roles).toContain('PROVEEDOR'));
    const roles = http.expectOne('/api/personas/2/roles');
    expect(roles.request.method).toBe('PATCH');
    expect(roles.request.body).toEqual({ roles: ['CLIENTE', 'PROVEEDOR'] });
  });

  it('usa el contrato real de consulta documental', () => {
    api.consultarDocumento('DNI', '12345678').subscribe({ error: (e) => expect(e.status).toBe(501) });
    const request = http.expectOne('/api/consultas/DNI/12345678');
    request.flush({ message: 'Consulta externa no disponible en laboratorio' }, { status: 501, statusText: 'Not Implemented' });
  });
});

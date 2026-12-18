import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FacturacionApi } from './facturacion-api';

describe('FacturacionApi', () => {
  let api: FacturacionApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(FacturacionApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('crea comprobante con el payload Laravel', () => {
    const body = { type: '01' as const, series: 'F001', number: 1, customer_document: '20123456789', customer_name: 'CLIENTE', items: [{ code: 'A', description: 'Pieza', quantity: 1, net_unit_cents: 10000 }] };
    api.crearComprobante(body).subscribe((invoice) => expect(invoice.total_cents).toBe(11800));
    const request = http.expectOne('/api/facturacion/comprobantes');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    request.flush({ ...body, id: 'uuid-1', status: 'DRAFT', total_cents: 11800 }, { status: 201, statusText: 'Created' });
  });

  it('consulta y envía al gateway fake', () => {
    api.obtenerComprobante('uuid-1').subscribe((invoice) => expect(invoice.id).toBe('uuid-1'));
    http.expectOne('/api/facturacion/comprobantes/uuid-1').flush({ id: 'uuid-1' });
    api.enviarComprobante('uuid-1').subscribe((invoice) => expect(invoice.status).toBe('ACCEPTED'));
    const request = http.expectOne('/api/facturacion/comprobantes/uuid-1/enviar');
    expect(request.request.method).toBe('POST');
    request.flush({ id: 'uuid-1', status: 'ACCEPTED', gateway_response: { accepted: true, code: '0', message: 'ACEPTADO EN LABORATORIO' } });
  });

  it('expone validaciones de Laravel en el error de cliente', () => {
    api.crearComprobante({ type: '01', series: 'F001', number: 1, customer_document: 'bad', customer_name: 'X', items: [] })
      .subscribe({ error: (error) => { expect(error.status).toBe(422); expect(error.message).toBe('The given data was invalid.'); expect(error.details).toBeDefined(); } });
    http.expectOne('/api/facturacion/comprobantes').flush({ message: 'The given data was invalid.', errors: { customer_document: ['The customer document field must be 11 digits.'] } }, { status: 422, statusText: 'Unprocessable Entity' });
  });
});

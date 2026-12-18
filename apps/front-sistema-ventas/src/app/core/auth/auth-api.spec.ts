import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthApi } from './auth-api';

describe('AuthApi', () => {
  let api: AuthApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(AuthApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('envía credenciales al endpoint de login de Security API', () => {
    const credentials = { usuario: 'admin', password: 'ChangeThisPassword123' };
    api.login(credentials).subscribe((response) => expect(response.usuario.usuario).toBe('admin'));
    const request = http.expectOne('/api/seguridad/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(credentials);
    request.flush({ token: 'signed.jwt.token', usuario: { id: 1, nombre: 'Admin', usuario: 'admin', rol: 'ADMIN', cargo: 'Administrador', modulos: ['01'] } });
  });
});

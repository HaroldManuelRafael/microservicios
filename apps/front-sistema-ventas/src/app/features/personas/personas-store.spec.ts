import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PersonasApi } from './personas-api';
import { PersonasStore } from './personas-store';
import { NuevaPersona, Persona } from './persona.model';

const persona: Persona = {
  id: 7,
  tipoDocumento: 'DNI',
  documento: '12345678',
  nombre: 'Ana Pérez Gómez',
  nombres: 'Ana',
  apellidoPaterno: 'Pérez',
  apellidoMaterno: 'Gómez',
  tipo: 'NATURAL',
  email: 'ana@example.test',
  telefono: '999999999',
  roles: ['CLIENTE'],
  estado: 'ACTIVO',
};

describe('PersonasStore', () => {
  let store: PersonasStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), PersonasApi, PersonasStore],
    });
    store = TestBed.inject(PersonasStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga y conserva las personas devueltas por People API', () => {
    store.cargar();
    expect(store.cargando()).toBe(true);
    http.expectOne('/api/personas').flush([persona]);
    expect(store.personas()).toEqual([persona]);
    expect(store.cargando()).toBe(false);
    expect(store.error()).toBe(false);
  });

  it('agrega al estado una persona creada por el backend', () => {
    const nueva: NuevaPersona = {
      tipoDocumento: 'DNI',
      documento: '12345678',
      nombre: 'Ana Pérez Gómez',
      nombres: 'Ana',
      apellidoPaterno: 'Pérez',
      apellidoMaterno: 'Gómez',
      tipo: 'NATURAL',
      email: 'ana@example.test',
      telefono: '999999999',
      direccion: 'Lima',
      roles: ['CLIENTE'],
    };
    let resultado: Persona | undefined;
    store.crear(nueva).subscribe((creada) => (resultado = creada));
    http.expectOne({ method: 'POST', url: '/api/personas' }).flush(persona, { status: 201, statusText: 'Created' });
    expect(resultado).toEqual(persona);
    expect(store.personas()).toContain(persona);
  });
});

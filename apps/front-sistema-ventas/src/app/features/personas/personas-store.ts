import { Injectable, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { NuevaPersona, Persona, RolPersona } from './persona.model';
import { PersonasApi } from './personas-api';

// Estado compartido por todas las pantallas del Módulo 6
@Injectable({ providedIn: 'root' })
export class PersonasStore {
  private readonly api = inject(PersonasApi);

  readonly personas = signal<Persona[]>([]);
  readonly cargando = signal(false);
  readonly error = signal(false);

  private cargada = false;

  // Carga la lista una sola vez; con `forzar` la vuelve a pedir
  cargar(forzar = false) {
    if (this.cargada && !forzar) return;

    this.cargando.set(true);
    this.error.set(false);

    this.api.listar().subscribe({
      next: (lista) => {
        this.personas.set(lista);
        this.cargada = true;
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  crear(datos: NuevaPersona) {
    return this.api
      .crear(datos)
      .pipe(tap((nueva) => this.personas.update((lista) => [nueva, ...lista])));
  }

  actualizarRoles(id: number, roles: RolPersona[]) {
    return this.api
      .actualizarRoles(id, roles)
      .pipe(
        tap((actualizada) =>
          this.personas.update((lista) =>
            lista.map((p) => (p.id === actualizada.id ? actualizada : p)),
          ),
        ),
      );
  }
}

import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { DatosRol, RolCatalogo } from './rol.model';
import { BADGE_ROL } from './roles-reglas';
import { RolesApi } from './roles-api';

// Catálogo de roles compartido: de aquí salen las opciones de todos los formularios del Módulo 6
@Injectable({ providedIn: 'root' })
export class RolesStore {
  private readonly api = inject(RolesApi);

  readonly roles = signal<RolCatalogo[]>([]);
  readonly cargando = signal(false);
  readonly error = signal(false);

  readonly activos = computed(() => this.roles().filter((r) => r.estado === 'ACTIVO'));
  private readonly porCodigo = computed(() => new Map(this.roles().map((r) => [r.codigo, r])));

  private cargado = false;

  cargar(forzar = false) {
    if (this.cargado && !forzar) return;

    this.cargando.set(true);
    this.error.set(false);

    this.api.listar().subscribe({
      next: (lista) => {
        this.roles.set(lista);
        this.cargado = true;
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  // Texto y color para mostrar un rol (si el código ya no existe, se muestra tal cual en gris)
  ui(codigo: string): { texto: string; clases: string } {
    const rol = this.porCodigo().get(codigo);
    return rol
      ? { texto: rol.nombre, clases: BADGE_ROL[rol.color] }
      : { texto: codigo, clases: 'bg-slate-200 text-slate-700' };
  }

  crear(datos: DatosRol) {
    return this.api.crear(datos).pipe(tap((r) => this.roles.update((lista) => [...lista, r])));
  }

  actualizar(id: number, datos: DatosRol) {
    return this.api
      .actualizar(id, datos)
      .pipe(tap((r) => this.roles.update((lista) => lista.map((x) => (x.id === r.id ? r : x)))));
  }

  eliminar(id: number) {
    return this.api
      .eliminar(id)
      .pipe(tap(() => this.roles.update((lista) => lista.filter((r) => r.id !== id))));
  }
}

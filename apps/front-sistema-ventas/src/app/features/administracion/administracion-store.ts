import { Injectable, computed, inject, signal } from '@angular/core';
import { forkJoin, tap } from 'rxjs';
import {
  DatosMenu,
  DatosModulo,
  DatosPermiso,
  DatosUsuarioEdicion,
  DatosUsuarioNuevo,
  Modulo,
  Permiso,
  Usuario,
} from './administracion.model';
import { AdministracionApi } from './administracion-api';

// Estado compartido por las pantallas de Usuarios, Módulos y Permisos
@Injectable({ providedIn: 'root' })
export class AdministracionStore {
  private readonly api = inject(AdministracionApi);

  readonly usuarios = signal<Usuario[]>([]);
  readonly modulos = signal<Modulo[]>([]);
  readonly permisos = signal<Permiso[]>([]);
  readonly cargando = signal(false);
  readonly error = signal(false);

  // Todos los menús con el nombre de su módulo (para el selector de permisos)
  readonly menus = computed(() =>
    this.modulos().flatMap((m) =>
      m.menus.map((menu) => ({ ...menu, moduloId: m.id, moduloNombre: m.nombre })),
    ),
  );

  private cargado = false;

  cargar(forzar = false) {
    if (this.cargado && !forzar) return;

    this.cargando.set(true);
    this.error.set(false);

    forkJoin({
      usuarios: this.api.listarUsuarios(),
      modulos: this.api.listarModulos(),
      permisos: this.api.listarPermisos(),
    }).subscribe({
      next: (datos) => {
        this.usuarios.set(datos.usuarios);
        this.modulos.set(datos.modulos);
        this.permisos.set(datos.permisos);
        this.cargado = true;
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }

  // ----- Usuarios -----
  crearUsuario(datos: DatosUsuarioNuevo) {
    return this.api
      .crearUsuario(datos)
      .pipe(tap((u) => this.usuarios.update((lista) => [...lista, u])));
  }

  actualizarUsuario(id: number, datos: DatosUsuarioEdicion) {
    return this.api.actualizarUsuario(id, datos).pipe(
      tap((u) => {
        this.usuarios.update((lista) => lista.map((x) => (x.id === u.id ? u : x)));
      }),
    );
  }

  eliminarUsuario(id: number) {
    return this.api.eliminarUsuario(id).pipe(
      tap(() => {
        this.usuarios.update((lista) => lista.filter((u) => u.id !== id));
        this.permisos.update((lista) => lista.filter((p) => p.usuarioId !== id));
      }),
    );
  }

  // ----- Módulos y menús -----
  crearModulo(datos: DatosModulo) {
    return this.api
      .crearModulo(datos)
      .pipe(tap((m) => this.modulos.update((lista) => [...lista, m])));
  }

  actualizarModulo(id: number, datos: DatosModulo) {
    return this.api
      .actualizarModulo(id, datos)
      .pipe(tap((m) => this.modulos.update((lista) => lista.map((x) => (x.id === m.id ? m : x)))));
  }

  eliminarModulo(id: number) {
    const menusDelModulo = this.modulos().find((m) => m.id === id)?.menus.map((m) => m.id) ?? [];
    return this.api.eliminarModulo(id).pipe(
      tap(() => {
        this.modulos.update((lista) => lista.filter((m) => m.id !== id));
        this.permisos.update((lista) => lista.filter((p) => !menusDelModulo.includes(p.menuId)));
      }),
    );
  }

  agregarMenu(moduloId: number, datos: DatosMenu) {
    return this.api.agregarMenu(moduloId, datos).pipe(
      tap((menu) =>
        this.modulos.update((lista) =>
          lista.map((m) => (m.id === moduloId ? { ...m, menus: [...m.menus, menu] } : m)),
        ),
      ),
    );
  }

  eliminarMenu(moduloId: number, menuId: number) {
    return this.api.eliminarMenu(moduloId, menuId).pipe(
      tap(() => {
        this.modulos.update((lista) =>
          lista.map((m) =>
            m.id === moduloId ? { ...m, menus: m.menus.filter((x) => x.id !== menuId) } : m,
          ),
        );
        this.permisos.update((lista) => lista.filter((p) => p.menuId !== menuId));
      }),
    );
  }

  // ----- Permisos -----
  crearPermiso(datos: DatosPermiso) {
    return this.api
      .crearPermiso(datos)
      .pipe(tap((p) => this.permisos.update((lista) => [p, ...lista])));
  }

  eliminarPermiso(id: number) {
    return this.api
      .eliminarPermiso(id)
      .pipe(tap(() => this.permisos.update((lista) => lista.filter((p) => p.id !== id))));
  }
}

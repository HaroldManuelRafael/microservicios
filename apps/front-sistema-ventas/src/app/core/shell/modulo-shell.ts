import { Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { AuthStore } from '../auth/auth-store';

export interface ItemMenu {
  etiqueta: string;
  ruta: string;
  icono: string;
  color: string;
  exacto?: boolean;
}

export interface GrupoMenu {
  titulo: string;
  items: ItemMenu[];
}

export type Acento = 'azul' | 'turquesa';

// Clases completas, para que Tailwind las detecte
const ACENTOS: Record<Acento, { fondo: string; icono: string; codigo: string; avatar: string }> = {
  azul: {
    fondo: 'bg-[#0a1230]',
    icono: 'bg-blue-600 text-white',
    codigo: 'text-sky-400',
    avatar: 'bg-blue-900 text-white',
  },
  turquesa: {
    fondo: 'bg-[#08192b]',
    icono: 'bg-teal-500 text-white',
    codigo: 'text-teal-300',
    avatar: 'bg-teal-900 text-teal-300 ring-1 ring-teal-400/40',
  },
};

@Component({
  selector: 'app-modulo-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icono],
  templateUrl: './modulo-shell.html',
})

export class ModuloShell {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  // Lo que cambia de un módulo a otro
  readonly nombre = input.required<string>();
  readonly codigo = input.required<string>();
  readonly icono = input.required<string>();
  readonly grupos = input.required<GrupoMenu[]>();
  readonly acento = input<Acento>('azul');

  readonly clases = computed(() => ACENTOS[this.acento()]);
  readonly menuMovilAbierto = signal(false);
  readonly menuColapsado = signal(false);

  readonly iconos = ICONOS;
  readonly usuario = this.auth.usuario;
  readonly iniciales = this.auth.iniciales;

  // El título de la barra superior se lee de `data.titulo` de la ruta activa
  readonly titulo = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let ruta = this.router.routerState.snapshot.root;
        while (ruta.firstChild) ruta = ruta.firstChild;
        return (ruta.data['titulo'] as string) ?? '';
      }),
    ),
    { initialValue: '' },
  );

  readonly breadcrumb = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let ruta = this.router.routerState.snapshot.root;
        while (ruta.firstChild) ruta = ruta.firstChild;
        return (ruta.data['titulo'] as string) ?? this.nombre();
      }),
    ),
    { initialValue: '' },
  );

  cerrarSesion() {
    this.auth.logout();
  }

  alternarMenuColapsado() {
    this.menuColapsado.update((colapsado) => !colapsado);
  }
}

import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GrupoMenu, ModuloShell } from '../../core/shell/modulo-shell';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';

@Component({
  selector: 'app-personas-layout',
  imports: [ModuloShell, Icono],
  template: `
    <app-modulo-shell
      nombre="Registro Único"
      codigo="MÓDULO 6 - PERSONAS"
      acento="turquesa"
      [icono]="iconos.usuarios"
      [grupos]="grupos"
    >
      <div barra-superior class="flex items-center gap-3">
        <label class="flex w-72 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-500 focus-within:ring-2 focus-within:ring-teal-500/30">
          <app-icono [d]="iconos.lupa" class="h-4 w-4" />
          <input
            #busqueda
            type="search"
            placeholder="Buscar DNI/RUC o Nombre..."
            (keydown.enter)="buscar(busqueda.value)"
            class="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
          />
        </label>
        <span class="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700">
          <app-icono [d]="iconos.base" class="h-4 w-4" />
          BD Unificada
        </span>
      </div>
    </app-modulo-shell>
  `,
})
export class PersonasLayout {
  private readonly router = inject(Router);
  protected readonly iconos = ICONOS;

  protected readonly grupos: GrupoMenu[] = [
    {
      titulo: 'FLUJO DE IDENTIFICACIÓN',
      items: [
        { etiqueta: 'Panel Principal', ruta: '/personas/panel', icono: ICONOS.panel, color: 'text-teal-400' },
        { etiqueta: 'Registro Central', ruta: '/personas/registro-central', icono: ICONOS.persona, color: 'text-sky-400' },
      ],
    },
    {
      titulo: 'CLASIFICACIÓN',
      items: [
        { etiqueta: 'Catálogo de Roles', ruta: '/personas/roles', icono: ICONOS.escudo, color: 'text-amber-400' },
      ],
    },
    {
      titulo: 'PUNTOS DE ENTRADA',
      items: [
        { etiqueta: 'Atención al Cliente', ruta: '/personas/atencion-cliente', icono: ICONOS.chat, color: 'text-emerald-400' },
      ],
    },
  ];

  // La búsqueda global lleva al Registro Central con el texto como parámetro (?q=...)
  protected buscar(texto: string) {
    this.router.navigate(['/personas/registro-central'], {
      queryParams: { q: texto.trim() || null },
    });
  }
}

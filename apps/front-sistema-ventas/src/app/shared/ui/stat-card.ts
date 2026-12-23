import { Component, input } from '@angular/core';
import { Icono } from './icono';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [Icono],
  template: `
    <article class="flex items-start justify-between gap-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
      <div class="min-w-0">
        <p class="text-[11px] font-semibold tracking-wider text-slate-500">{{ titulo() }}</p>
        <p class="mt-2 text-3xl font-semibold text-slate-900">{{ valor() }}</p>
        <p class="mt-1 text-xs text-slate-500">{{ detalle() }}</p>
      </div>
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg {{ iconoClase() }}">
        <app-icono [d]="icono()" class="h-5 w-5" />
      </span>
    </article>
  `,
})
export class StatCard {
  readonly titulo = input.required<string>();
  readonly valor = input.required<string | number>();
  readonly detalle = input.required<string>();
  readonly icono = input.required<string>();
  readonly iconoClase = input('bg-sky-50 text-sky-700');
}

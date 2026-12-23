import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div class="min-w-0">
        @if (eyebrow()) { <p class="text-xs font-semibold uppercase tracking-wider text-sky-700">{{ eyebrow() }}</p> }
        <h1 class="mt-1 text-xl font-semibold text-slate-900 sm:text-2xl">{{ titulo() }}</h1>
        @if (descripcion()) { <p class="mt-1 max-w-3xl text-sm text-slate-500">{{ descripcion() }}</p> }
      </div>
      <div class="flex items-center gap-2"><ng-content /></div>
    </header>
  `,
})
export class PageHeader {
  readonly titulo = input.required<string>();
  readonly descripcion = input('');
  readonly eyebrow = input('');
}

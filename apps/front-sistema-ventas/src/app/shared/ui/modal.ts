import { Component, input, output } from '@angular/core';
import { Icono } from './icono';
import { ICONOS } from './iconos';

@Component({
  selector: 'app-modal',
  imports: [Icono],
  // Esc cierra el modal
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="titulo()"
        class="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-7 shadow-2xl"
      >
        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <h2 class="text-lg font-bold text-slate-900">{{ titulo() }}</h2>
          <button
            type="button"
            (click)="cerrar.emit()"
            aria-label="Cerrar"
            class="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <app-icono [d]="iconos.cerrar" [grosor]="2" class="h-5 w-5" />
          </button>
        </div>

        <ng-content />
      </div>
    </div>
  `,
})
export class Modal {
  readonly titulo = input.required<string>();
  readonly cerrar = output<void>();
  protected readonly iconos = ICONOS;
}
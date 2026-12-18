import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-en-construccion',
  template: `
    <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <h2 class="text-lg font-bold text-slate-800">{{ titulo }}</h2>
      <p class="mt-2 text-sm text-slate-500">
        Esta sección se implementará en los próximos pasos.
      </p>
    </div>
  `,
})
export class EnConstruccion {
  readonly titulo: string = inject(ActivatedRoute).snapshot.data['titulo'] ?? 'Sección';
}
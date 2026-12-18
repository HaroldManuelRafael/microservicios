import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icono',
  host: { class: 'inline-block shrink-0' },
  template: `
    <svg
      class="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      [attr.stroke-width]="grosor()"
      stroke="currentColor"
    >
      <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="d()" />
    </svg>
  `,
})
export class Icono {
  readonly d = input.required<string>();
  readonly grosor = input(1.6);
}
import { Routes } from '@angular/router';

export const FACTURACION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./facturas-page').then((m) => m.FacturasPage),
  },
];
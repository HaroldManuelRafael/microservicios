import { Routes } from '@angular/router';
export const COMERCIAL_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./clientes-page').then((m) => m.ClientesPage) },
];
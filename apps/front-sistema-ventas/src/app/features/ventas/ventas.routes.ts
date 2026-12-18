import { Routes } from '@angular/router';

export const VENTAS_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pedidos' },
  {
    path: 'pedidos',
    loadComponent: () =>
      import('./pedidos/pedidos-page').then((m) => m.PedidosPage),
  },
];
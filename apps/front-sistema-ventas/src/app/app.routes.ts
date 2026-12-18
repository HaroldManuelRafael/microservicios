import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./core/auth/login-page').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'modulos' },
      {
        path: 'modulos',
        loadComponent: () => import('./core/shell/modulos-layout').then((m) => m.ModulosLayout),
        children: [
          {
            path: '',
            loadComponent: () => import('./core/shell/modulos-page').then((m) => m.ModulosPage),
          },
        ],
      },
      { path: 'administracion', loadChildren: () => import('./features/administracion/administracion.routes').then((m) => m.ADMINISTRACION_ROUTES) },
      { path: 'personas', loadChildren: () => import('./features/personas/personas.routes').then((m) => m.PERSONAS_ROUTES) },
      { path: 'ventas', loadChildren: () => import('./features/ventas/ventas.routes').then((m) => m.VENTAS_ROUTES) },
      { path: 'facturacion', loadChildren: () => import('./features/facturacion/facturacion.routes').then((m) => m.FACTURACION_ROUTES) },
      { path: 'suministros', loadChildren: () => import('./features/suministros/suministros.routes').then((m) => m.SUMINISTROS_ROUTES) },
      { path: 'comercial', loadChildren: () => import('./features/comercial/comercial.routes').then((m) => m.COMERCIAL_ROUTES) },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
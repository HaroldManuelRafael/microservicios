import { Routes } from '@angular/router';
export const SEGURIDAD_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./usuarios-page').then((m) => m.UsuariosPage) },
];
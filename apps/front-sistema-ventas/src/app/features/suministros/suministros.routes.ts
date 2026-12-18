import { Routes } from '@angular/router';
export const SUMINISTROS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./suministros-page').then((m) => m.SuministrosPage) },
];
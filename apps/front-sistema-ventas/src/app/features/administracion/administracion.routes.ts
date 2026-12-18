import { Routes } from '@angular/router';

export const ADMINISTRACION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./administracion-layout').then((m) => m.AdministracionLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'panel' },
      {
        path: 'panel',
        loadComponent: () => import('./dashboard-page').then((m) => m.DashboardPage),
        data: { titulo: 'Panel Principal' },
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./usuarios-page').then((m) => m.UsuariosPage),
        data: { titulo: 'Gestión de Usuarios' },
      },
      {
        path: 'modulos',
        loadComponent: () => import('./modulos-page').then((m) => m.ModulosPage),
        data: { titulo: 'Catálogo de Módulos y Menús' },
      },
      {
        path: 'permisos',
        loadComponent: () => import('./permisos-page').then((m) => m.PermisosPage),
        data: { titulo: 'Asignación de Permisos por Menú/Usuario' },
      },
    ],
  },
];

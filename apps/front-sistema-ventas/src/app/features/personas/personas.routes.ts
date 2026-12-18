import { Routes } from '@angular/router';

export const PERSONAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./personas-layout').then((m) => m.PersonasLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'panel' },
      {
        path: 'panel',
        loadComponent: () => import('./panel-page').then((m) => m.PanelPage),
        data: { titulo: 'Panel Principal - Resumen del Registro' },
      },
      {
        path: 'registro-central',
        loadComponent: () => import('./registro-central-page').then((m) => m.RegistroCentralPage),
        data: { titulo: 'Registro Central de Personas (Directorio Maestro)' },
      },
      {
        path: 'roles',
        loadComponent: () => import('./roles-page').then((m) => m.RolesPage),
        data: { titulo: 'Catálogo de Roles de Persona' },
      },
      {
        path: 'atencion-cliente',
        loadComponent: () => import('./atencion-cliente-page').then((m) => m.AtencionClientePage),
        data: { titulo: 'Atención al Cliente' },
      },
    ],
  },
];

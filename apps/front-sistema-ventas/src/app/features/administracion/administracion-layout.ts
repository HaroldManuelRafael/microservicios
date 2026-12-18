import { Component } from '@angular/core';
import { GrupoMenu, ModuloShell } from '../../core/shell/modulo-shell';
import { ICONOS } from '../../shared/ui/iconos';

@Component({
  selector: 'app-administracion-layout',
  imports: [ModuloShell],
  // ⚠ Si `acento` no compila, copia aquí el valor que tenía tu layout anterior
  template: `
    <app-modulo-shell
      nombre="AdminAccess"
      codigo="MÓDULO 1"
      acento="azul"
      [icono]="iconos.candado"
      [grupos]="grupos"
    />
  `,
})
export class AdministracionLayout {
  protected readonly iconos = ICONOS;

  protected readonly grupos: GrupoMenu[] = [
    {
      titulo: 'MENÚ PRINCIPAL',
      items: [
        { etiqueta: 'Panel Principal', ruta: '/administracion/panel', icono: ICONOS.panel, color: 'text-sky-400' },
        { etiqueta: 'Gestión de Usuarios', ruta: '/administracion/usuarios', icono: ICONOS.usuarios, color: 'text-emerald-400' },
        { etiqueta: 'Catálogo de Módulos', ruta: '/administracion/modulos', icono: ICONOS.cubo, color: 'text-amber-400' },
        { etiqueta: 'Asignación de Permisos', ruta: '/administracion/permisos', icono: ICONOS.llave, color: 'text-violet-400' },
      ],
    },
  ];
}

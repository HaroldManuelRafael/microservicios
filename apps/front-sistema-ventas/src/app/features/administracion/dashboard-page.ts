import { Component, computed, inject, signal } from '@angular/core';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { DashboardAdministracion } from './administracion.model';
import { AdministracionApi } from './administracion-api';
import { ESTADO_REGISTRO_UI, haceTiempo } from './administracion-reglas';

@Component({
  selector: 'app-dashboard-page',
  imports: [Icono],
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  private readonly api = inject(AdministracionApi);

  protected readonly iconos = ICONOS;
  protected readonly estados = ESTADO_REGISTRO_UI;
  protected readonly haceTiempo = haceTiempo;

  protected readonly datos = signal<DashboardAdministracion | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);

  protected readonly kpis = computed(() => {
    const d = this.datos();
    if (!d) return [];
    return [
      {
        titulo: 'TOTAL USUARIOS',
        valor: d.totalUsuarios,
        detalle: `+${d.variacionMes}% este mes`,
        detalleClase: 'text-emerald-600',
        flecha: true,
        icono: ICONOS.usuarios,
        iconoClase: 'bg-blue-50 text-blue-600',
      },
      {
        titulo: 'MÓDULOS ACTIVOS',
        valor: d.modulosActivos,
        detalle: 'En todo el sistema',
        detalleClase: 'text-slate-500',
        flecha: false,
        icono: ICONOS.cubo,
        iconoClase: 'bg-amber-50 text-amber-600',
      },
      {
        titulo: 'PERMISOS ASIGNADOS',
        valor: d.permisosAsignados,
        detalle: 'Actualmente activos',
        detalleClase: 'text-violet-600',
        flecha: false,
        icono: ICONOS.escudo,
        iconoClase: 'bg-violet-50 text-violet-600',
      },
      {
        titulo: 'ACCESOS VIGENTES',
        valor: d.accesosVigentes,
        detalle: 'Sin restricción vencida',
        detalleClase: 'text-emerald-600',
        flecha: false,
        icono: ICONOS.reloj,
        iconoClase: 'bg-emerald-50 text-emerald-600',
      },
    ];
  });

  // Pasos del diagrama de flujo del proceso
  protected readonly pasos = [
    { n: 1, titulo: 'Login & Verificación', detalle: 'Validación de credenciales', clase: 'bg-blue-500/20 text-blue-300' },
    { n: 2, titulo: 'Usuarios y Módulos', detalle: 'Catálogo de menús del sistema', clase: 'bg-emerald-500/20 text-emerald-300' },
    { n: 3, titulo: 'Vigencia Temporal', detalle: 'Fecha Inicio - Fecha Fin', clase: 'bg-violet-500/20 text-violet-300' },
  ];

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.cargando.set(true);
    this.error.set(false);

    this.api.dashboard().subscribe({
      next: (d) => {
        this.datos.set(d);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(true);
        this.cargando.set(false);
      },
    });
  }
}

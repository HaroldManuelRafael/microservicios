import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { StatCard } from '../../shared/ui/stat-card';
import { ESTADOS_UI, TIPOS_UI } from './persona-reglas';
import { PersonasStore } from './personas-store';
import { RolesStore } from './roles-store';
import { AtencionesApi } from './atenciones-api';

@Component({
  selector: 'app-panel-page',
  imports: [RouterLink, Icono, StatCard],
  templateUrl: './panel-page.html',
})
export class PanelPage {
  private readonly store = inject(PersonasStore);
  private readonly rolesStore = inject(RolesStore);
  private readonly atencionesApi = inject(AtencionesApi);
  private readonly atenciones = signal<number | null>(null);

  protected readonly iconos = ICONOS;
  protected readonly cargando = this.store.cargando;
  protected readonly error = this.store.error;

  protected readonly tipos = TIPOS_UI;
  protected readonly ui = (codigo: string) => this.rolesStore.ui(codigo);
  protected readonly estados = ESTADOS_UI;

  // Los KPIs se calculan sobre la lista del store
  protected readonly kpis = computed(() => {
    const lista = this.store.personas();
    return [
      {
        titulo: 'TOTAL REGISTRADOS',
        valor: lista.length,
        detalle: 'Directorio Unificado',
        detalleIcono: ICONOS.checkCirculo,
        detalleClase: 'text-emerald-600',
        icono: ICONOS.usuarios,
        iconoClase: 'bg-emerald-50 text-emerald-600',
      },
      {
        titulo: 'PERSONAS NATURALES',
        valor: lista.filter((p) => p.tipo === 'NATURAL').length,
        detalle: 'Identidades registradas',
        detalleIcono: ICONOS.usuarioCirculo,
        detalleClase: 'text-emerald-600',
        icono: ICONOS.usuarioCirculo,
        iconoClase: 'bg-emerald-50 text-emerald-600',
      },
      {
        titulo: 'PERSONAS JURÍDICAS',
        valor: lista.filter((p) => p.tipo === 'JURIDICA').length,
        detalle: 'RUC / Razón Social',
        detalleIcono: ICONOS.edificio,
        detalleClase: 'text-teal-600',
        icono: ICONOS.edificio,
        iconoClase: 'bg-teal-50 text-teal-600',
      },
      {
        titulo: 'CLIENTES',
        valor: lista.filter((p) => p.roles.includes('CLIENTE')).length,
        detalle: 'Puntos de Venta/Atención',
        detalleIcono: ICONOS.chat,
        detalleClase: 'text-emerald-600',
        icono: ICONOS.usuarios,
        iconoClase: 'bg-emerald-50 text-emerald-600',
      },
      {
        titulo: 'PROVEEDORES',
        valor: lista.filter((p) => p.roles.includes('PROVEEDOR')).length,
        detalle: 'Rol asignado en registro',
        detalleIcono: ICONOS.edificio,
        detalleClase: 'text-blue-600',
        icono: ICONOS.edificio,
        iconoClase: 'bg-blue-50 text-blue-600',
      },
      {
        titulo: 'USUARIOS SISTEMA',
        valor: lista.filter((p) => p.roles.includes('USUARIO')).length,
        detalle: 'Con acceso al sistema',
        detalleIcono: ICONOS.escudo,
        detalleClase: 'text-amber-600',
        icono: ICONOS.usuarioCirculo,
        iconoClase: 'bg-amber-50 text-amber-600',
      },
      {
        titulo: 'ATENCIONES REGISTRADAS',
        valor: this.atenciones() ?? '—',
        detalle: this.atenciones() === null ? 'API de atenciones no disponible' : 'Historial de atención',
        detalleIcono: ICONOS.chat,
        detalleClase: this.atenciones() === null ? 'text-slate-400' : 'text-emerald-600',
        icono: ICONOS.chat,
        iconoClase: 'bg-violet-50 text-violet-600',
      },
    ];
  });

  protected readonly ultimos = computed(() => this.store.personas().slice(0, 5));

  // Tarjetas del diagrama de flujo (cada una lleva a su pantalla)
  protected readonly flujo = [
    {
      etiqueta: 'Entrada A',
      chip: 'bg-emerald-100 text-emerald-800',
      titulo: 'Atención al Cliente',
      detalle: 'Registro e historial de atenciones: ventas, notas de crédito y débito, consultas y reclamos.',
      ruta: '/personas/atencion-cliente',
      icono: ICONOS.chat,
      iconoClase: 'text-emerald-600',
      tarjeta: 'border-slate-200 bg-white hover:border-emerald-300',
    },
    {
      etiqueta: 'Módulo 1 (Acceso)',
      chip: 'bg-amber-100 text-amber-800',
      titulo: 'Habilitar Usuario del Sistema',
      detalle: 'Se busca a la persona por documento en el Registro Central para crear su usuario y contraseña.',
      ruta: '/administracion/usuarios',
      icono: ICONOS.usuarioMas,
      iconoClase: 'text-amber-600',
      tarjeta: 'border-slate-200 bg-white hover:border-amber-300',
    },
    {
      etiqueta: 'Núcleo Central',
      chip: 'bg-teal-100 text-teal-800',
      titulo: 'Registro Central de Personas',
      detalle: 'Directorio maestro unificado con asignación multi-rol (Cliente / Usuario).',
      ruta: '/personas/registro-central',
      icono: ICONOS.base,
      iconoClase: 'text-teal-600',
      tarjeta: 'border-teal-300 bg-teal-50/40 hover:border-teal-400',
    },
  ];

  constructor() {
    this.store.cargar();
    this.rolesStore.cargar();
    this.atencionesApi.listar().subscribe({
      next: (lista) => this.atenciones.set(lista.length),
      error: () => this.atenciones.set(null),
    });
  }
}

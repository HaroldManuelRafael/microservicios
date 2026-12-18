import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { Modal } from '../../shared/ui/modal';
import { AccionPermiso, DatosPermiso, Permiso } from './administracion.model';
import { AdministracionStore } from './administracion-store';
import {
  ACCIONES,
  ACCION_TEXTO,
  ESTADO_PERMISO_UI,
  estadoDePermiso,
  hoyISO,
  rangoFechasValido,
} from './administracion-reglas';

// Al menos una acción marcada
const alMenosUnaAccion = (g: AbstractControl) => {
  const v = g.value as Record<AccionPermiso, boolean>;
  return Object.values(v).some(Boolean) ? null : { sinAcciones: true };
};

// Fecha de hoy + N días (YYYY-MM-DD, hora local)
const enDias = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
};

@Component({
  selector: 'app-permisos-page',
  imports: [ReactiveFormsModule, Icono, Modal],
  templateUrl: './permisos-page.html',
})
export class PermisosPage {
  private readonly fb = inject(FormBuilder);
  protected readonly store = inject(AdministracionStore);

  protected readonly iconos = ICONOS;
  protected readonly acciones = ACCIONES;
  protected readonly accionTexto = ACCION_TEXTO;
  protected readonly estadoUi = ESTADO_PERMISO_UI;

  // Solo los usuarios activos pueden recibir permisos
  protected readonly usuariosActivos = computed(() =>
    this.store.usuarios().filter((u) => u.estado === 'ACTIVO'),
  );

  // Cada permiso con su vigencia evaluada contra la fecha de hoy
  protected readonly matriz = computed(() =>
    this.store.permisos().map((p) => ({
      ...p,
      estado: estadoDePermiso(p.fechaInicio, p.fechaFin),
    })),
  );

  // Menús agrupados por módulo para el <select>
  protected readonly modulosConMenus = computed(() =>
    this.store.modulos().filter((m) => m.menus.length > 0),
  );

  protected readonly guardando = signal(false);
  protected readonly aviso = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly porRevocar = signal<Permiso | null>(null);
  protected readonly revocando = signal(false);
  protected readonly errorRevocar = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    usuarioId: [0, [Validators.min(1)]],
    menuId: [0, [Validators.min(1)]],
    acciones: this.fb.nonNullable.group(
      { LECTURA: [true], ESCRITURA: [false], MODIFICAR: [false], ELIMINAR: [false] },
      { validators: [alMenosUnaAccion] },
    ),
    vigencia: this.fb.nonNullable.group(
      { fechaInicio: [hoyISO(), [Validators.required]], fechaFin: [enDias(30), [Validators.required]] },
      { validators: [rangoFechasValido] },
    ),
  });

  constructor() {
    this.store.cargar();

    // Cuando llegan los datos, se preselecciona el primer usuario y el primer menú
    effect(() => {
      const usuarios = this.usuariosActivos();
      const menus = this.store.menus();
      const c = this.form.controls;
      if (c.usuarioId.value === 0 && usuarios.length > 0) c.usuarioId.setValue(usuarios[0].id);
      if (c.menuId.value === 0 && menus.length > 0) c.menuId.setValue(menus[0].id);
    });
  }

  protected get rangoInvalido() {
    const g = this.form.controls.vigencia;
    return g.hasError('rangoInvalido') && (g.dirty || g.touched);
  }

  protected get sinAcciones() {
    const g = this.form.controls.acciones;
    return g.invalid && (g.dirty || g.touched);
  }

  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const datos: DatosPermiso = {
      usuarioId: Number(v.usuarioId),
      menuId: Number(v.menuId),
      acciones: this.acciones.filter((a) => v.acciones[a.valor]).map((a) => a.valor),
      fechaInicio: v.vigencia.fechaInicio,
      fechaFin: v.vigencia.fechaFin,
    };

    this.aviso.set(null);
    this.error.set(null);
    this.guardando.set(true);

    this.store.crearPermiso(datos).subscribe({
      next: (p) => {
        this.guardando.set(false);
        this.aviso.set(`Permiso asignado a ${p.usuarioNombre} sobre "${p.menuNombre}".`);
        setTimeout(() => this.aviso.set(null), 5000);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.error.set(err.error?.message ?? 'No se pudo guardar el permiso. Intente nuevamente.');
      },
    });
  }

  protected pedirRevocar(p: Permiso) {
    this.errorRevocar.set(null);
    this.porRevocar.set(p);
  }

  protected confirmarRevocar() {
    const p = this.porRevocar();
    if (!p) return;

    this.revocando.set(true);
    this.errorRevocar.set(null);

    this.store.eliminarPermiso(p.id).subscribe({
      next: () => {
        this.revocando.set(false);
        this.porRevocar.set(null);
      },
      error: () => {
        this.revocando.set(false);
        this.errorRevocar.set('No se pudo revocar el permiso. Intente nuevamente.');
      },
    });
  }
}

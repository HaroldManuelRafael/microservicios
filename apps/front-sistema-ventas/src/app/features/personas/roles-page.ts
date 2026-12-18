import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { Modal } from '../../shared/ui/modal';
import { ColorRol, RolCatalogo } from './rol.model';
import { COLORES_ROL, codigoDesdeNombre } from './roles-reglas';
import { PersonasStore } from './personas-store';
import { RolesStore } from './roles-store';

@Component({
  selector: 'app-roles-page',
  imports: [ReactiveFormsModule, Icono, Modal],
  templateUrl: './roles-page.html',
})
export class RolesPage {
  private readonly fb = inject(FormBuilder);
  private readonly personasStore = inject(PersonasStore);
  protected readonly store = inject(RolesStore);

  protected readonly iconos = ICONOS;
  protected readonly colores = COLORES_ROL;

  protected readonly aviso = signal<string | null>(null);

  // Cuántas personas tiene cada rol
  protected readonly conteo = computed(() => {
    const m = new Map<string, number>();
    for (const p of this.personasStore.personas()) {
      for (const r of p.roles) m.set(r, (m.get(r) ?? 0) + 1);
    }
    return m;
  });

  // ----- Crear / editar -----
  protected readonly modalAbierto = signal(false);
  protected readonly editando = signal<RolCatalogo | null>(null);
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal<string | null>(null);
  protected readonly colorElegido = signal<ColorRol>('violet');
  private codigoManual = false;

  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(40)]],
    codigo: ['', [Validators.required, Validators.pattern(/^[A-Z0-9_]{2,20}$/)]],
    descripcion: ['', [Validators.maxLength(120)]],
    estado: ['ACTIVO' as 'ACTIVO' | 'INACTIVO'],
  });

  // ----- Eliminar -----
  protected readonly porEliminar = signal<RolCatalogo | null>(null);
  protected readonly eliminando = signal(false);
  protected readonly errorEliminar = signal<string | null>(null);

  constructor() {
    this.store.cargar();
    this.personasStore.cargar();

    // El código se sugiere desde el nombre mientras no se haya escrito a mano
    this.form.controls.nombre.valueChanges.subscribe((n) => {
      if (this.editando() || this.codigoManual) return;
      this.form.controls.codigo.setValue(codigoDesdeNombre(n));
    });
    this.form.controls.codigo.valueChanges.subscribe((c) => {
      if (this.editando()) return;
      if (c !== codigoDesdeNombre(this.form.controls.nombre.value)) this.codigoManual = true;
    });
  }

  protected ui(r: RolCatalogo) {
    return COLORES_ROL.find((c) => c.valor === r.color)!.badge;
  }

  protected invalido(campo: 'nombre' | 'codigo' | 'descripcion') {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  protected abrirNuevo() {
    this.editando.set(null);
    this.codigoManual = false;
    this.errorForm.set(null);
    this.colorElegido.set('violet');
    this.form.reset({ nombre: '', codigo: '', descripcion: '', estado: 'ACTIVO' });
    this.form.controls.codigo.enable();
    this.form.controls.estado.enable();
    this.modalAbierto.set(true);
  }

  protected abrirEditar(r: RolCatalogo) {
    this.editando.set(r);
    this.errorForm.set(null);
    this.colorElegido.set(r.color);
    this.form.reset({
      nombre: r.nombre,
      codigo: r.codigo,
      descripcion: r.descripcion,
      estado: r.estado,
    });
    // El código identifica al rol en las personas: no se cambia una vez creado
    this.form.controls.codigo.disable();
    if (r.sistema) this.form.controls.estado.disable();
    else this.form.controls.estado.enable();
    this.modalAbierto.set(true);
  }

  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const datos = {
      codigo: v.codigo,
      nombre: v.nombre.trim(),
      descripcion: v.descripcion.trim(),
      color: this.colorElegido(),
      estado: v.estado,
    };

    this.errorForm.set(null);
    this.guardando.set(true);

    const actual = this.editando();
    const op = actual ? this.store.actualizar(actual.id, datos) : this.store.crear(datos);

    op.subscribe({
      next: (r) => {
        this.guardando.set(false);
        this.modalAbierto.set(false);
        this.mostrarAviso(actual ? `Rol "${r.nombre}" actualizado.` : `Rol "${r.nombre}" creado.`);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.errorForm.set(err.error?.message ?? 'No se pudo guardar el rol. Intente nuevamente.');
      },
    });
  }

  protected pedirEliminar(r: RolCatalogo) {
    this.errorEliminar.set(null);
    this.porEliminar.set(r);
  }

  protected confirmarEliminar() {
    const r = this.porEliminar();
    if (!r) return;

    this.eliminando.set(true);
    this.errorEliminar.set(null);

    this.store.eliminar(r.id).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.porEliminar.set(null);
        this.mostrarAviso(`Rol "${r.nombre}" eliminado.`);
      },
      error: (err: HttpErrorResponse) => {
        this.eliminando.set(false);
        this.errorEliminar.set(err.error?.message ?? 'No se pudo eliminar el rol.');
      },
    });
  }

  private mostrarAviso(texto: string) {
    this.aviso.set(texto);
    setTimeout(() => this.aviso.set(null), 5000);
  }
}

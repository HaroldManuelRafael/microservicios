import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { Modal } from '../../shared/ui/modal';
import { DatosMenu, DatosModulo, Modulo } from './administracion.model';
import { AdministracionStore } from './administracion-store';

interface Confirmacion {
  titulo: string;
  mensaje: string;
  ejecutar: () => Observable<unknown>;
}

@Component({
  selector: 'app-modulos-page',
  imports: [ReactiveFormsModule, Icono, Modal],
  templateUrl: './modulos-page.html',
})
export class ModulosPage {
  private readonly fb = inject(FormBuilder);
  protected readonly store = inject(AdministracionStore);
  protected readonly iconos = ICONOS;

  // ----- Modal de módulo (alta / edición) -----
  protected readonly modalModulo = signal(false);
  protected readonly moduloEditando = signal<Modulo | null>(null);

  protected readonly formModulo = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    icono: ['', [Validators.maxLength(40)]],
    descripcion: ['', [Validators.maxLength(200)]],
  });

  // ----- Modal de menú -----
  protected readonly menuDeModulo = signal<Modulo | null>(null);

  protected readonly formMenu = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    ruta: ['', [Validators.required, Validators.pattern(/^\/[\w\-/]*$/)]],
  });

  // ----- Confirmación (eliminar módulo o menú) -----
  protected readonly confirmacion = signal<Confirmacion | null>(null);

  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.store.cargar();
  }

  protected invalidoModulo(campo: 'nombre' | 'icono' | 'descripcion') {
    const c = this.formModulo.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  protected invalidoMenu(campo: 'nombre' | 'ruta') {
    const c = this.formMenu.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  // ===== Módulo =====
  protected abrirNuevoModulo() {
    this.moduloEditando.set(null);
    this.formModulo.reset({ nombre: '', icono: '', descripcion: '' });
    this.error.set(null);
    this.modalModulo.set(true);
  }

  protected abrirEditarModulo(m: Modulo) {
    this.moduloEditando.set(m);
    this.formModulo.reset({ nombre: m.nombre, icono: m.icono, descripcion: m.descripcion });
    this.error.set(null);
    this.modalModulo.set(true);
  }

  protected guardarModulo() {
    if (this.formModulo.invalid) {
      this.formModulo.markAllAsTouched();
      return;
    }

    const v = this.formModulo.getRawValue();
    const datos: DatosModulo = {
      nombre: v.nombre.trim(),
      icono: v.icono.trim() || 'fa-cubes',
      descripcion: v.descripcion.trim(),
    };
    const actual = this.moduloEditando();

    this.ejecutar(
      actual ? this.store.actualizarModulo(actual.id, datos) : this.store.crearModulo(datos),
      () => this.modalModulo.set(false),
    );
  }

  protected pedirEliminarModulo(m: Modulo) {
    this.error.set(null);
    this.confirmacion.set({
      titulo: 'Eliminar Módulo',
      mensaje: `¿Eliminar "${m.nombre}"? Se borrarán sus ${m.menus.length} menús y los permisos asignados sobre ellos.`,
      ejecutar: () => this.store.eliminarModulo(m.id),
    });
  }

  // ===== Menú =====
  protected abrirNuevoMenu(m: Modulo) {
    this.formMenu.reset({ nombre: '', ruta: '' });
    this.error.set(null);
    this.menuDeModulo.set(m);
  }

  protected guardarMenu() {
    const modulo = this.menuDeModulo();
    if (!modulo) return;

    if (this.formMenu.invalid) {
      this.formMenu.markAllAsTouched();
      return;
    }

    const v = this.formMenu.getRawValue();
    const datos: DatosMenu = { nombre: v.nombre.trim(), ruta: v.ruta.trim() };

    this.ejecutar(this.store.agregarMenu(modulo.id, datos), () => this.menuDeModulo.set(null));
  }

  protected pedirEliminarMenu(m: Modulo, menuId: number, nombre: string) {
    this.error.set(null);
    this.confirmacion.set({
      titulo: 'Quitar Menú',
      mensaje: `¿Quitar "${nombre}" de ${m.nombre}? También se revocarán los permisos asignados sobre este menú.`,
      ejecutar: () => this.store.eliminarMenu(m.id, menuId),
    });
  }

  protected confirmar() {
    const c = this.confirmacion();
    if (c) this.ejecutar(c.ejecutar(), () => this.confirmacion.set(null));
  }

  // Ejecuta una petición con estado de carga y mensaje de error común
  private ejecutar(peticion: Observable<unknown>, alTerminar: () => void) {
    this.error.set(null);
    this.guardando.set(true);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        alTerminar();
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.error.set(err.error?.message ?? 'No se pudo completar la operación. Intente nuevamente.');
      },
    });
  }
}

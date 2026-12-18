import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Persona } from '../personas/persona.model';
import { PersonasApi } from '../personas/personas-api';
import { RolesStore } from '../personas/roles-store';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { Modal } from '../../shared/ui/modal';
import { EstadoUsuario, Usuario } from './administracion.model';
import { AdministracionStore } from './administracion-store';
import { ESTADO_USUARIO_UI, contrasenasCoinciden } from './administracion-reglas';

@Component({
  selector: 'app-usuarios-page',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, Icono, Modal],
  templateUrl: './usuarios-page.html',
})
export class UsuariosPage {
  private readonly fb = inject(FormBuilder);
  private readonly personasApi = inject(PersonasApi);
  protected readonly store = inject(AdministracionStore);

  protected readonly iconos = ICONOS;
  private readonly rolesStore = inject(RolesStore);
  protected readonly rolUi = (codigo: string) => this.rolesStore.ui(codigo);
  protected readonly estadoUi = ESTADO_USUARIO_UI;

  // ----- Listado y búsqueda -----
  protected readonly busqueda = signal('');
  protected readonly filtrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    if (!q) return this.store.usuarios();
    return this.store
      .usuarios()
      .filter(
        (u) =>
          u.nombre.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.documento.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q),
      );
  });

  // ----- Modal: habilitar acceso (nuevo) o editar -----
  protected readonly modo = signal<'nuevo' | 'editar' | null>(null);
  protected readonly editando = signal<Usuario | null>(null);
  protected readonly guardando = signal(false);
  protected readonly errorModal = signal<string | null>(null);

  // Paso 1 (solo nuevo): búsqueda de la persona en el Registro Central por documento
  protected readonly documento = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^[A-Za-z0-9]{8,12}$/)],
  });
  protected readonly buscando = signal(false);
  protected readonly errorBusqueda = signal<string | null>(null);
  // undefined → aún no se busca | null → no existe | Persona → encontrada
  protected readonly persona = signal<Persona | null | undefined>(undefined);

  protected readonly cuentaExistente = computed(() => {
    const p = this.persona();
    return p ? (this.store.usuarios().find((u) => u.personaId === p.id) ?? null) : null;
  });
  protected readonly habilitable = computed(() => {
    const p = this.persona();
    return !!p && p.roles.includes('USUARIO') && !this.cuentaExistente();
  });

  // Paso 2: credenciales
  protected readonly form = this.fb.nonNullable.group(
    {
      username: ['', [Validators.required, Validators.pattern(/^[a-z0-9._-]{4,30}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmar: [''],
      estado: ['ACTIVO' as EstadoUsuario],
    },
    { validators: [contrasenasCoinciden] },
  );

  // Confirmación de eliminación
  protected readonly porEliminar = signal<Usuario | null>(null);
  protected readonly eliminando = signal(false);
  protected readonly errorEliminar = signal<string | null>(null);

  constructor() {
    this.rolesStore.cargar();
    this.store.cargar();

    // Si se cambia el documento, el resultado de la búsqueda anterior ya no vale
    this.documento.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.persona.set(undefined);
      this.errorBusqueda.set(null);
    });
  }

  protected inicial(nombre: string) {
    return nombre.trim().charAt(0).toUpperCase();
  }

  protected invalido(campo: 'username' | 'password') {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  protected get noCoinciden() {
    return this.form.hasError('noCoinciden') && this.form.controls.confirmar.dirty;
  }

  // ===== Abrir / cerrar =====
  protected abrirNuevo() {
    this.editando.set(null);
    this.documento.reset('', { emitEvent: false });
    this.persona.set(undefined);
    this.errorBusqueda.set(null);
    this.errorModal.set(null);

    const { username, password } = this.form.controls;
    username.enable();
    password.setValidators([Validators.required, Validators.minLength(8)]);
    this.form.reset({ username: '', password: '', confirmar: '', estado: 'ACTIVO' });

    this.modo.set('nuevo');
  }

  protected abrirEditar(u: Usuario) {
    this.editando.set(u);
    this.errorModal.set(null);

    const { username, password } = this.form.controls;
    username.disable(); // el nombre de usuario no se cambia
    password.setValidators([Validators.minLength(8)]); // opcional al editar
    this.form.reset({ username: u.username, password: '', confirmar: '', estado: u.estado });

    this.modo.set('editar');
  }

  protected cerrar() {
    this.modo.set(null);
  }

  // ===== Paso 1: buscar persona por documento =====
  protected buscar() {
    if (this.documento.invalid) {
      this.documento.markAsTouched();
      return;
    }

    this.buscando.set(true);
    this.errorBusqueda.set(null);
    this.persona.set(undefined);

    this.personasApi.buscarPorDocumento(this.documento.value.trim().toUpperCase()).subscribe({
      next: (p) => {
        this.buscando.set(false);
        this.persona.set(p);
        // Sugerencia de usuario: la parte del correo antes de la @
        const sugerido = p.email
          .split('@')[0]
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, '')
          .slice(0, 30);
        this.form.controls.username.setValue(sugerido);
      },
      error: (err: HttpErrorResponse) => {
        this.buscando.set(false);
        if (err.status === 404) this.persona.set(null);
        else this.errorBusqueda.set('No se pudo realizar la búsqueda. Intente nuevamente.');
      },
    });
  }

  // ===== Paso 2: guardar =====
  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.form.controls.confirmar.markAsDirty();
      return;
    }

    const v = this.form.getRawValue();
    const actual = this.editando();

    let peticion;
    if (actual) {
      peticion = this.store.actualizarUsuario(actual.id, {
        estado: v.estado,
        password: v.password || undefined,
      });
    } else {
      const persona = this.persona();
      if (!persona || !this.habilitable()) return;
      peticion = this.store.crearUsuario({
        personaId: persona.id,
        username: v.username.trim().toLowerCase(),
        password: v.password,
        estado: v.estado,
      });
    }

    this.errorModal.set(null);
    this.guardando.set(true);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modo.set(null);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.errorModal.set(err.error?.message ?? 'No se pudo guardar. Intente nuevamente.');
      },
    });
  }

  // ===== Eliminar acceso =====
  protected pedirEliminar(u: Usuario) {
    this.errorEliminar.set(null);
    this.porEliminar.set(u);
  }

  protected confirmarEliminar() {
    const u = this.porEliminar();
    if (!u) return;

    this.eliminando.set(true);
    this.errorEliminar.set(null);

    this.store.eliminarUsuario(u.id).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.porEliminar.set(null);
      },
      error: () => {
        this.eliminando.set(false);
        this.errorEliminar.set('No se pudo revocar el acceso. Intente nuevamente.');
      },
    });
  }
}

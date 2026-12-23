import { DatePipe, DecimalPipe } from '@angular/common';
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
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { Atencion, CanalAtencion, TipoAtencion } from './atencion.model';
import {
  CANALES_ATENCION,
  CANAL_TEXTO,
  TIPOS_ATENCION,
  TIPO_ATENCION_UI,
} from './atencion-reglas';
import { Persona } from './persona.model';
import { AtencionesApi } from './atenciones-api';
import { PersonasApi } from './personas-api';
import { AuthStore } from '../../core/auth/auth-store';
import { peopleErrorMessage } from './people-api-error';

@Component({
  selector: 'app-atencion-cliente-page',
  imports: [ReactiveFormsModule, FormsModule, RouterLink, DatePipe, DecimalPipe, Icono],
  templateUrl: './atencion-cliente-page.html',
})
export class AtencionClientePage {
  private readonly fb = inject(FormBuilder);
  private readonly personasApi = inject(PersonasApi);
  private readonly atencionesApi = inject(AtencionesApi);
  private readonly auth = inject(AuthStore);

  protected readonly iconos = ICONOS;
  protected readonly tipos = TIPOS_ATENCION;
  protected readonly tipoUi = TIPO_ATENCION_UI;
  protected readonly canales = CANALES_ATENCION;
  protected readonly canalTexto = CANAL_TEXTO;

  // ----- Registrar atención -----
  // Paso 1: la persona se busca por documento en el Registro Central
  protected readonly documento = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^[A-Za-z0-9]{6,12}$/)],
  });
  protected readonly buscando = signal(false);
  protected readonly errorBusqueda = signal<string | null>(null);
  // undefined → aún no se busca | null → no existe | Persona → encontrada
  protected readonly persona = signal<Persona | null | undefined>(undefined);

  // Paso 2: datos de la atención
  protected readonly form = this.fb.nonNullable.group({
    tipo: ['VENTA' as TipoAtencion],
    canal: ['PRESENCIAL' as CanalAtencion],
    referencia: ['', [Validators.maxLength(30)]],
    monto: [null as number | null, [Validators.min(0)]],
    detalle: ['', [Validators.maxLength(300)]],
  });

  protected readonly guardando = signal(false);
  protected readonly aviso = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  // ----- Atenciones realizadas -----
  protected readonly atenciones = signal<Atencion[]>([]);
  protected readonly cargando = signal(true);
  protected readonly errorLista = signal(false);

  protected readonly filtroTipo = signal<TipoAtencion | ''>('');
  protected readonly filtroTexto = signal('');

  protected readonly filtradas = computed(() => {
    const tipo = this.filtroTipo();
    const texto = this.filtroTexto().trim().toLowerCase();

    return this.atenciones().filter(
      (a) =>
        (!tipo || a.tipo === tipo) &&
        (!texto ||
          [a.nombre, a.documento, a.referencia ?? ''].some((v) => v.toLowerCase().includes(texto))),
    );
  });

  constructor() {
    this.cargar();

    // Si se cambia el documento, la persona encontrada antes ya no vale
    this.documento.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.persona.set(undefined);
      this.errorBusqueda.set(null);
    });
  }

  protected cargar() {
    this.cargando.set(true);
    this.errorLista.set(false);

    this.atencionesApi.listar().subscribe({
      next: (lista) => {
        this.atenciones.set(lista);
        this.cargando.set(false);
      },
      error: () => {
        this.errorLista.set(true);
        this.cargando.set(false);
      },
    });
  }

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
      },
      error: (err: unknown) => {
        this.buscando.set(false);
        if ((err as { status?: number }).status === 404) this.persona.set(null);
        else this.errorBusqueda.set(peopleErrorMessage(err, 'No se pudo realizar la búsqueda.'));
      },
    });
  }

  protected invalido(campo: 'referencia' | 'monto' | 'detalle') {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  protected limpiar() {
    this.documento.reset('', { emitEvent: false });
    this.persona.set(undefined);
    this.form.reset({ tipo: 'VENTA', canal: 'PRESENCIAL', referencia: '', monto: null, detalle: '' });
    this.error.set(null);
  }

  protected registrar() {
    const persona = this.persona();
    if (!persona) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const operador = this.auth.usuario()?.usuario?.trim();
    if (!operador) {
      this.error.set('La sesión no contiene un usuario autenticado válido. Vuelva a iniciar sesión.');
      return;
    }

    this.error.set(null);
    this.aviso.set(null);
    this.guardando.set(true);

    this.atencionesApi
      .registrar({
        personaId: persona.id,
        tipo: v.tipo,
        canal: v.canal,
        referencia: v.referencia.trim() || undefined,
        monto: v.monto ?? undefined,
        detalle: v.detalle.trim() || undefined,
      }, operador)
      .subscribe({
        next: (creada) => {
          this.guardando.set(false);
          this.atenciones.update((lista) => [creada, ...lista]);
          this.limpiar();
          this.aviso.set(`Atención registrada para ${creada.nombre}.`);
          setTimeout(() => this.aviso.set(null), 5000);
        },
        error: (err: unknown) => {
          this.guardando.set(false);
          this.error.set(peopleErrorMessage(err, 'No se pudo registrar la atención.'));
        },
      });
  }
}

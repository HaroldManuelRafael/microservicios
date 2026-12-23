import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../../shared/ui/modal';
import { DOCUMENTOS, DOCUMENTOS_POR_TIPO, reglasDocumento } from './persona-reglas';
import { NuevaPersona, Persona, TipoDocumento, TipoPersona } from './persona.model';
import { PersonasStore } from './personas-store';
import { PersonasApi } from './personas-api';
import { peopleErrorMessage } from './people-api-error';
import { RolesStore } from './roles-store';

@Component({
  selector: 'app-persona-form-modal',
  imports: [ReactiveFormsModule, Modal],
  templateUrl: './persona-form-modal.html',
})
export class PersonaFormModal implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(PersonasStore);
  private readonly api = inject(PersonasApi);
  protected readonly rolesStore = inject(RolesStore);

  // Opcionales: precargan el documento y marcan el rol "Usuario Sistema"
  readonly documentoInicial = input('');
  readonly rolUsuario = input(false);

  readonly cerrar = output<void>();
  readonly guardada = output<Persona>();

  protected readonly guardando = signal(false);
  protected readonly consultando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    tipo: ['NATURAL' as TipoPersona],
    tipoDocumento: ['DNI' as TipoDocumento],
    documento: ['', reglasDocumento('DNI')],
    // Persona natural
    nombres: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    apellidoPaterno: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    apellidoMaterno: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    // Persona jurídica
    razonSocial: ['', [Validators.maxLength(150)]],
    email: ['', [Validators.email]],
    telefono: ['', [Validators.pattern(/^[0-9\-\s]{7,15}$/)]],
    direccion: ['', [Validators.maxLength(200)]],
  });

  // Roles elegidos (las opciones salen del catálogo de roles)
  protected readonly seleccion = signal<string[]>(['CLIENTE']);
  protected readonly sinRol = signal(false);

  protected readonly tipo = toSignal(this.form.controls.tipo.valueChanges, {
    initialValue: this.form.controls.tipo.value,
  });
  protected readonly tipoDocumento = toSignal(this.form.controls.tipoDocumento.valueChanges, {
    initialValue: this.form.controls.tipoDocumento.value,
  });

  protected readonly documentos = DOCUMENTOS;
  protected readonly documentosDisponibles = computed(() => DOCUMENTOS_POR_TIPO[this.tipo()]);
  protected readonly docActual = computed(() => DOCUMENTOS[this.tipoDocumento()]);

  constructor() {
    this.rolesStore.cargar();

    // Al cambiar el tipo de persona, se propone su primer documento (Natural → DNI, Jurídica → RUC)
    this.form.controls.tipo.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((tipo) =>
        this.form.controls.tipoDocumento.setValue(DOCUMENTOS_POR_TIPO[tipo][0]),
      );

    // Natural → nombres y apellidos obligatorios | Jurídica → solo razón social
    this.form.controls.tipo.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((tipo) => this.aplicarCamposNombre(tipo));

    // Al cambiar el documento: se limpia el número y se aplican las reglas del nuevo tipo
    this.form.controls.tipoDocumento.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((tipoDoc) => {
        const control = this.form.controls.documento;
        control.reset('');
        control.setValidators(reglasDocumento(tipoDoc));
        control.updateValueAndValidity();
      });
  }

  private aplicarCamposNombre(tipo: TipoPersona) {
    const { nombres, apellidoPaterno, apellidoMaterno, razonSocial } = this.form.controls;
    const natural = [nombres, apellidoPaterno, apellidoMaterno];

    natural.forEach((c) => {
      if (tipo === 'NATURAL') c.addValidators(Validators.required);
      else c.removeValidators(Validators.required);
      c.reset('');
    });

    if (tipo === 'JURIDICA') razonSocial.addValidators([Validators.required, Validators.minLength(3)]);
    else razonSocial.removeValidators([Validators.required, Validators.minLength(3)]);
    razonSocial.reset('');

    [...natural, razonSocial].forEach((c) => c.updateValueAndValidity());
  }

  ngOnInit() {
    // Los inputs recién tienen valor aquí, no en el constructor
    const doc = this.documentoInicial().trim();
    if (doc) {
      const tipoDoc: TipoDocumento = doc.length === 11 ? 'RUC' : doc.length === 8 ? 'DNI' : 'CE';
      this.form.controls.tipo.setValue(DOCUMENTOS[tipoDoc].tipoPersona);
      this.form.controls.tipoDocumento.setValue(tipoDoc);
      this.form.controls.documento.setValue(doc);
    }

    if (this.rolUsuario()) {
      this.seleccion.set(['USUARIO']);
    }
  }

  protected invalido(
    campo:
      | 'documento'
      | 'nombres'
      | 'apellidoPaterno'
      | 'apellidoMaterno'
      | 'razonSocial'
      | 'email'
      | 'telefono',
  ): boolean {
    const control = this.form.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  protected alternarRol(codigo: string) {
    this.seleccion.update((lista) =>
      lista.includes(codigo) ? lista.filter((c) => c !== codigo) : [...lista, codigo],
    );
    this.sinRol.set(false);
  }

  protected consultarDocumento() {
    const documento = this.form.controls.documento;
    if (documento.invalid) {
      documento.markAsTouched();
      return;
    }
    this.consultando.set(true);
    this.error.set(null);
    this.api.consultarDocumento(this.tipoDocumento(), documento.value.trim().toUpperCase()).subscribe({
      next: (datos) => {
        this.consultando.set(false);
        if (this.tipo() === 'NATURAL') this.form.controls.nombres.setValue(datos.nombre);
        else this.form.controls.razonSocial.setValue(datos.nombre);
        if (datos.direccion) this.form.controls.direccion.setValue(datos.direccion);
      },
      error: (err: unknown) => {
        this.consultando.set(false);
        this.error.set(peopleErrorMessage(err, 'No se pudo consultar el documento.'));
      },
    });
  }

  protected guardar() {
    if (this.seleccion().length === 0) this.sinRol.set(true);

    if (this.form.invalid || this.seleccion().length === 0) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const natural = v.tipo === 'NATURAL';
    const nombres = v.nombres.trim();
    const apellidoPaterno = v.apellidoPaterno.trim();
    const apellidoMaterno = v.apellidoMaterno.trim();

    const persona: NuevaPersona = {
      tipo: v.tipo,
      tipoDocumento: v.tipoDocumento,
      documento: v.documento.trim().toUpperCase(),
      // `nombre` sigue siendo el texto que muestran las tablas y búsquedas
      nombre: natural
        ? `${nombres} ${apellidoPaterno} ${apellidoMaterno}`
        : v.razonSocial.trim(),
      ...(natural ? { nombres, apellidoPaterno, apellidoMaterno } : {}),
      email: v.email.trim().toLowerCase(),
      telefono: v.telefono.trim(),
      direccion: v.direccion.trim(),
      roles: this.seleccion(),
    };

    this.error.set(null);
    this.guardando.set(true);

    this.store.crear(persona).subscribe({
      next: (creada) => {
        this.guardando.set(false);
        this.guardada.emit(creada);
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.error.set(peopleErrorMessage(err, 'No se pudo guardar la persona.'));
      },
    });
  }
}

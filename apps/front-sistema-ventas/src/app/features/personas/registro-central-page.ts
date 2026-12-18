import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Icono } from '../../shared/ui/icono';
import { ICONOS } from '../../shared/ui/iconos';
import { Modal } from '../../shared/ui/modal';
import { PersonaFormModal } from './persona-form-modal';
import { ESTADOS_UI, TIPOS_UI } from './persona-reglas';
import { Persona, TipoPersona } from './persona.model';
import { PersonasStore } from './personas-store';
import { RolesStore } from './roles-store';

@Component({
  selector: 'app-registro-central-page',
  imports: [FormsModule, Icono, Modal, PersonaFormModal],
  templateUrl: './registro-central-page.html',
})
export class RegistroCentralPage {
  private readonly store = inject(PersonasStore);
  private readonly route = inject(ActivatedRoute);
  protected readonly rolesStore = inject(RolesStore);

  protected readonly iconos = ICONOS;

  // Estado compartido (store)
  protected readonly personas = this.store.personas;
  protected readonly cargando = this.store.cargando;
  protected readonly error = this.store.error;

  // Filtros
  protected readonly tipo = signal<TipoPersona | ''>('');
  protected readonly rol = signal('');
  protected readonly texto = signal('');

  protected readonly modalAbierto = signal(false);
  protected readonly aviso = signal<string | null>(null);

  protected readonly filtradas = computed(() => {
    const tipo = this.tipo();
    const rol = this.rol();
    const texto = this.texto().trim().toLowerCase();

    return this.personas().filter(
      (p) =>
        (!tipo || p.tipo === tipo) &&
        (!rol || p.roles.includes(rol)) &&
        (!texto ||
          [p.nombre, p.documento, p.email].some((v) => v.toLowerCase().includes(texto))),
    );
  });

  // ----- Modal para cambiar los roles de una persona -----
  protected readonly personaRoles = signal<Persona | null>(null);
  protected readonly guardandoRoles = signal(false);
  protected readonly errorRoles = signal<string | null>(null);

  // Roles marcados en el modal (las opciones salen del catálogo de roles)
  protected readonly seleccionRoles = signal<string[]>([]);
  protected readonly sinRoles = signal(false);

  // Roles activos + los que la persona ya tiene aunque se hayan desactivado después
  protected readonly opcionesRoles = computed(() => {
    const p = this.personaRoles();
    return this.rolesStore
      .roles()
      .filter((r) => r.estado === 'ACTIVO' || (p?.roles.includes(r.codigo) ?? false));
  });

  protected readonly tipos = TIPOS_UI;
  protected readonly ui = (codigo: string) => this.rolesStore.ui(codigo);
  protected readonly estados = ESTADOS_UI;

  constructor() {
    this.store.cargar();
    this.rolesStore.cargar();

    // El buscador de la barra superior envía ?q=texto
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((p) => this.texto.set(p.get('q') ?? ''));
  }

  protected alGuardar(persona: Persona) {
    // El store ya agregó la persona a la lista
    this.modalAbierto.set(false);
    this.aviso.set(`${persona.nombre} fue registrada correctamente.`);
    setTimeout(() => this.aviso.set(null), 5000);
  }

  protected abrirRoles(p: Persona) {
    this.errorRoles.set(null);
    this.sinRoles.set(false);
    this.seleccionRoles.set([...p.roles]);
    this.personaRoles.set(p);
  }

  protected alternarRol(codigo: string) {
    this.seleccionRoles.update((lista) =>
      lista.includes(codigo) ? lista.filter((c) => c !== codigo) : [...lista, codigo],
    );
    this.sinRoles.set(false);
  }

  protected guardarRoles() {
    const p = this.personaRoles();
    if (!p) return;

    const roles = this.seleccionRoles();
    if (roles.length === 0) {
      this.sinRoles.set(true);
      return;
    }

    this.errorRoles.set(null);
    this.guardandoRoles.set(true);

    this.store.actualizarRoles(p.id, roles).subscribe({
      next: (actualizada) => {
        this.guardandoRoles.set(false);
        this.personaRoles.set(null);
        this.aviso.set(`Roles de ${actualizada.nombre} actualizados.`);
        setTimeout(() => this.aviso.set(null), 5000);
      },
      error: () => {
        this.guardandoRoles.set(false);
        this.errorRoles.set('No se pudieron actualizar los roles. Intente nuevamente.');
      },
    });
  }
}

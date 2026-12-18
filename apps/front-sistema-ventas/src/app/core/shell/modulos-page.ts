import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../auth/auth-store';
import { COLORES, MODULOS } from './modulos.config';

@Component({
  selector: 'app-modulos-page',
  imports: [RouterLink],
  templateUrl: './modulos-page.html',
})
export class ModulosPage {
  private readonly auth = inject(AuthStore);

  readonly colores = COLORES;

  // Solo los módulos habilitados para el usuario de la sesión
  readonly modulos = computed(() => {
    const habilitados = this.auth.usuario()?.modulos ?? [];
    return MODULOS.filter((m) => habilitados.includes(m.id));
  });
}
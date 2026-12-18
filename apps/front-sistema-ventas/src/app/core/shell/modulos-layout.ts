import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthStore } from '../auth/auth-store';

@Component({
  selector: 'app-modulos-layout',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './modulos-layout.html',
})
export class ModulosLayout {
  private readonly auth = inject(AuthStore);

  readonly usuario = this.auth.usuario;
  readonly anio = new Date().getFullYear();
  readonly version = '1.0.0';

  readonly iniciales = computed(() =>
    (this.usuario()?.nombre ?? '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase(),
  );

  cerrarSesion() {
    this.auth.logout();
  }
}
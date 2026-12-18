import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthApi } from './auth-api';
import { LoginRequest, LoginResponse } from './auth.models';

const SESSION_KEY = 'sigma.session';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);

  private readonly session = signal<LoginResponse | null>(this.leerSesion());

  readonly usuario = computed(() => this.session()?.usuario ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);
  
  readonly iniciales = computed(() =>
    (this.usuario()?.nombre ?? '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase(),
  );

  login(credenciales: LoginRequest) {
    return this.api.login(credenciales).pipe(
      tap((res) => {
        this.session.set(res);
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(res));
      }),
    );
  }

  logout() {
    this.session.set(null);
    sessionStorage.removeItem(SESSION_KEY);
    this.router.navigateByUrl('/login');
  }

  private leerSesion(): LoginResponse | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as LoginResponse) : null;
    } catch {
      return null;
    }
  }
}
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  DashboardAdministracion,
  DatosMenu,
  DatosModulo,
  DatosPermiso,
  DatosUsuarioEdicion,
  DatosUsuarioNuevo,
  MenuModulo,
  Modulo,
  Permiso,
  Usuario,
} from './administracion.model';

// Cada método corresponde a un endpoint del gateway del Módulo 01
@Injectable({ providedIn: 'root' })
export class AdministracionApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/administracion`;

  // Panel
  dashboard() {
    return this.http.get<DashboardAdministracion>(`${this.base}/dashboard`);
  }

  // Usuarios
  listarUsuarios() {
    return this.http.get<Usuario[]>(`${this.base}/usuarios`);
  }
  crearUsuario(datos: DatosUsuarioNuevo) {
    return this.http.post<Usuario>(`${this.base}/usuarios`, datos);
  }
  actualizarUsuario(id: number, datos: DatosUsuarioEdicion) {
    return this.http.put<Usuario>(`${this.base}/usuarios/${id}`, datos);
  }
  eliminarUsuario(id: number) {
    return this.http.delete<void>(`${this.base}/usuarios/${id}`);
  }

  // Módulos y menús
  listarModulos() {
    return this.http.get<Modulo[]>(`${this.base}/modulos`);
  }
  crearModulo(datos: DatosModulo) {
    return this.http.post<Modulo>(`${this.base}/modulos`, datos);
  }
  actualizarModulo(id: number, datos: DatosModulo) {
    return this.http.put<Modulo>(`${this.base}/modulos/${id}`, datos);
  }
  eliminarModulo(id: number) {
    return this.http.delete<void>(`${this.base}/modulos/${id}`);
  }
  agregarMenu(moduloId: number, datos: DatosMenu) {
    return this.http.post<MenuModulo>(`${this.base}/modulos/${moduloId}/menus`, datos);
  }
  eliminarMenu(moduloId: number, menuId: number) {
    return this.http.delete<void>(`${this.base}/modulos/${moduloId}/menus/${menuId}`);
  }

  // Permisos
  listarPermisos() {
    return this.http.get<Permiso[]>(`${this.base}/permisos`);
  }
  crearPermiso(datos: DatosPermiso) {
    return this.http.post<Permiso>(`${this.base}/permisos`, datos);
  }
  eliminarPermiso(id: number) {
    return this.http.delete<void>(`${this.base}/permisos/${id}`);
  }
}

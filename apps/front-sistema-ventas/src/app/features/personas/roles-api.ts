import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { DatosRol, RolCatalogo } from './rol.model';
import { normalizePeopleError } from './people-api-error';
import { catchError, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RolesApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/roles`;

  listar() {
    return this.http.get<RolCatalogo[]>(this.base).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  crear(datos: DatosRol) {
    return this.http.post<RolCatalogo>(this.base, datos).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  actualizar(id: number, datos: DatosRol) {
    return this.http.put<RolCatalogo>(`${this.base}/${id}`, datos).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  // 409 si es un rol de sistema o si hay personas que lo tienen asignado
  eliminar(id: number) {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }
}

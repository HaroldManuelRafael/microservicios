import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Atencion, NuevaAtencion } from './atencion.model';
import { normalizePeopleError } from './people-api-error';

@Injectable({ providedIn: 'root' })
export class AtencionesApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/atenciones`;

  listar() {
    return this.http.get<Atencion[]>(this.base).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  registrar(atencion: NuevaAtencion, operador: string) {
    return this.http.post<Atencion>(this.base, atencion, {
      headers: new HttpHeaders({ 'x-demo-operator': operador }),
    }).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }
}

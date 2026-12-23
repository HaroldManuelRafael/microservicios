import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ConsultaDocumento,
  NuevaPersona,
  Persona,
  RolPersona,
  TipoDocumento,
} from './persona.model';
import { normalizePeopleError } from './people-api-error';

@Injectable({ providedIn: 'root' })
export class PersonasApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/personas`;

  listar(): Observable<Persona[]> {
    return this.http.get<Persona[]>(this.base).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  crear(persona: NuevaPersona) {
    return this.http.post<Persona>(this.base, persona).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  // 404 si la persona no existe en el Registro Central (previo obligatorio)
  buscarPorDocumento(documento: string) {
    return this.http.get<Persona>(`${this.base}/documento/${encodeURIComponent(documento)}`).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  actualizarRoles(id: number, roles: RolPersona[]) {
    return this.http.patch<Persona>(`${this.base}/${id}/roles`, { roles }).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }

  // Consulta a RENIEC (DNI) o SUNAT (RUC) a través del gateway
  consultarDocumento(tipo: TipoDocumento, numero: string) {
    return this.http.get<ConsultaDocumento>(
      `${environment.apiUrl}/consultas/${tipo}/${encodeURIComponent(numero)}`,
    ).pipe(catchError((error: unknown) => throwError(() => normalizePeopleError(error))));
  }
}

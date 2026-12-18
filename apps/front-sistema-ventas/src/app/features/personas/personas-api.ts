import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  ConsultaDocumento,
  NuevaPersona,
  Persona,
  RolPersona,
  TipoDocumento,
} from './persona.model';

@Injectable({ providedIn: 'root' })
export class PersonasApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/personas`;

  listar() {
    return this.http.get<Persona[]>(this.base);
  }

  crear(persona: NuevaPersona) {
    return this.http.post<Persona>(this.base, persona);
  }

  // 404 si la persona no existe en el Registro Central (previo obligatorio)
  buscarPorDocumento(documento: string) {
    return this.http.get<Persona>(`${this.base}/documento/${encodeURIComponent(documento)}`);
  }

  actualizarRoles(id: number, roles: RolPersona[]) {
    return this.http.patch<Persona>(`${this.base}/${id}/roles`, { roles });
  }

  // Consulta a RENIEC (DNI) o SUNAT (RUC) a través del gateway
  consultarDocumento(tipo: TipoDocumento, numero: string) {
    return this.http.get<ConsultaDocumento>(
      `${environment.apiUrl}/consultas/${tipo}/${encodeURIComponent(numero)}`,
    );
  }
}

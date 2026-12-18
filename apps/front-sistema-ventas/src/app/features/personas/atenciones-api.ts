import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Atencion, NuevaAtencion } from './atencion.model';

@Injectable({ providedIn: 'root' })
export class AtencionesApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/atenciones`;

  listar() {
    return this.http.get<Atencion[]>(this.base);
  }

  registrar(atencion: NuevaAtencion) {
    return this.http.post<Atencion>(this.base, atencion);
  }
}

export interface LoginRequest {
  usuario: string;
  password: string;
}

export interface Usuario {
  id: number;
  nombre: string;
  usuario: string;
  rol: string;
  cargo: string;
  modulos: string[]; // ids de módulos habilitados: '01' ... '06'
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}
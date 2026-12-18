export type ColorRol = 'emerald' | 'amber' | 'blue' | 'violet' | 'rose' | 'sky' | 'teal' | 'slate';
export type EstadoRol = 'ACTIVO' | 'INACTIVO';

// Un rol que se le puede asignar a una persona (Cliente, Usuario Sistema, Proveedor, ...)
export interface RolCatalogo {
  id: number;
  codigo: string; // identificador estable, en mayúsculas (ej. CLIENTE)
  nombre: string;
  descripcion: string;
  color: ColorRol;
  estado: EstadoRol;
  sistema: boolean; // los roles de sistema no se pueden eliminar ni desactivar
}

export type DatosRol = Pick<RolCatalogo, 'codigo' | 'nombre' | 'descripcion' | 'color' | 'estado'>;

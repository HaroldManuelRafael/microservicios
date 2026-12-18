export type ColorModulo = 'azul' | 'verde' | 'morado' | 'rojo' | 'naranja' | 'turquesa';

export interface ModuloSistema {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  etiqueta: string;
  estado: string;
  ruta: string;
  color: ColorModulo;
  icono: string; // atributo "d" de un SVG (24x24)
}

// Las clases se escriben completas para que Tailwind las detecte.
export const COLORES: Record<
  ColorModulo,
  { icono: string; etiqueta: string; codigo: string; boton: string }
> = {
  azul: {
    icono: 'bg-blue-50 text-blue-700',
    etiqueta: 'border-blue-200 bg-blue-50 text-blue-700',
    codigo: 'text-blue-700',
    boton: 'bg-[#0f4c81] hover:bg-[#0b3a63]',
  },
  verde: {
    icono: 'bg-emerald-50 text-emerald-700',
    etiqueta: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    codigo: 'text-emerald-700',
    boton: 'bg-emerald-700 hover:bg-emerald-800',
  },
  morado: {
    icono: 'bg-purple-50 text-purple-700',
    etiqueta: 'border-purple-200 bg-purple-50 text-purple-700',
    codigo: 'text-purple-700',
    boton: 'bg-purple-700 hover:bg-purple-800',
  },
  rojo: {
    icono: 'bg-rose-50 text-rose-700',
    etiqueta: 'border-rose-200 bg-rose-50 text-rose-700',
    codigo: 'text-rose-700',
    boton: 'bg-rose-700 hover:bg-rose-800',
  },
  naranja: {
    icono: 'bg-amber-50 text-amber-600',
    etiqueta: 'border-amber-200 bg-amber-50 text-amber-700',
    codigo: 'text-amber-600',
    boton: 'bg-amber-600 hover:bg-amber-700',
  },
  turquesa: {
    icono: 'bg-teal-50 text-teal-700',
    etiqueta: 'border-teal-200 bg-teal-50 text-teal-700',
    codigo: 'text-teal-700',
    boton: 'bg-teal-700 hover:bg-teal-800',
  },
};

export const MODULOS: ModuloSistema[] = [
  {
    id: '01',
    codigo: 'MÓDULO 01',
    titulo: 'Administración y Control de Acceso',
    descripcion:
      'Gestión de usuarios, asignación de permisos por menú/usuario con restricción de vigencia temporal (Fecha Inicio - Fecha Fin).',
    etiqueta: 'ACCESO ADMIN',
    estado: 'Acceso administrativo autorizado',
    ruta: '/administracion',
    color: 'azul',
    icono:
      'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
  },
  {
    id: '02',
    codigo: 'MÓDULO 02',
    titulo: 'Inventario y Registro de Productos',
    descripcion:
      'Base de datos de productos, actualización dinámica (+Stock manual / -Ventas), vencimientos y métodos PEPS/UEPS/Promedio.',
    etiqueta: 'STOCK & LOTES',
    estado: 'Almacén central habilitado',
    ruta: '/suministros',
    color: 'verde',
    icono: 'M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9',
  },
  {
    id: '03',
    codigo: 'MÓDULO 03',
    titulo: 'Caja y Punto de Venta (POS)',
    descripcion:
      'Apertura/cierre diaria y anual, escaneo de productos, cotizador rápido y emisión instantánea de comprobantes.',
    etiqueta: 'PUNTO DE VENTA',
    estado: 'Turno de caja: Abierto',
    ruta: '/ventas',
    color: 'morado',
    icono:
      'M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z',
  },
  {
    id: '04',
    codigo: 'MÓDULO 04',
    titulo: 'Compras, Facturación y Ajustes',
    descripcion:
      'Emisión de Facturas, Boletas y Notas de Venta. Emisión de Notas de Crédito (devoluciones) y Notas de Débito (errores).',
    etiqueta: 'FACTURACIÓN',
    estado: 'SUNAT / Facturación activa',
    ruta: '/facturacion',
    color: 'rojo',
    icono:
      'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  },
  {
    id: '05',
    codigo: 'MÓDULO 05',
    titulo: 'Adquisiciones y Proveedores',
    descripcion:
      'Registro de proveedores, Orden de Compra, Recepción de Mercadería, Validación contra Orden e Ingreso Automático de Stock.',
    etiqueta: 'LOGÍSTICA',
    estado: 'Recepción física de insumos',
    ruta: '/comercial',
    color: 'naranja',
    icono:
      'M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12',
  },
  {
    id: '06',
    codigo: 'MÓDULO 06',
    titulo: 'Registro Único de Personas',
    descripcion:
      'Directorio central maestro de identidades (Natural/Jurídica), Atención al Cliente y Previo Obligatorio para Usuarios Empresa.',
    etiqueta: 'RUP UNIFICADO',
    estado: 'Gobernanza de datos de persona',
    ruta: '/personas',
    color: 'turquesa',
    icono:
      'M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z',
  },
];
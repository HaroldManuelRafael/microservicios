import { ValidatorFn, Validators } from '@angular/forms';
import { EstadoPersona, TipoDocumento, TipoPersona } from './persona.model';

export interface ReglaDocumento {
  etiqueta: string;
  etiquetaLarga: string;
  patron: RegExp;
  maxlength: number;
  ejemplo: string;
  error: string;
  tipoPersona: TipoPersona;
  consultable: boolean; // ¿existe consulta a RENIEC/SUNAT?
}

export const DOCUMENTOS: Record<TipoDocumento, ReglaDocumento> = {
  DNI: {
    etiqueta: 'DNI',
    etiquetaLarga: 'DNI (Persona Natural)',
    patron: /^\d{8}$/,
    maxlength: 8,
    ejemplo: '78912345',
    error: 'El DNI debe tener 8 dígitos.',
    tipoPersona: 'NATURAL',
    consultable: true,
  },
  CE: {
    etiqueta: 'Carné de Extranjería',
    etiquetaLarga: 'Carné de Extranjería (Persona Natural)',
    patron: /^[A-Za-z0-9]{6,12}$/,
    maxlength: 12,
    ejemplo: '001234567',
    error: 'El carné de extranjería debe tener entre 6 y 12 caracteres (letras o números).',
    tipoPersona: 'NATURAL',
    consultable: false,
  },
  RUC: {
    etiqueta: 'RUC',
    etiquetaLarga: 'RUC (Persona Jurídica / Empresa)',
    patron: /^(10|15|16|17|20)\d{9}$/,
    maxlength: 11,
    ejemplo: '20123456789',
    error: 'El RUC debe tener 11 dígitos y empezar con 10, 15, 16, 17 o 20.',
    tipoPersona: 'JURIDICA',
    consultable: true,
  },
};

// Qué documentos admite cada tipo de persona
export const DOCUMENTOS_POR_TIPO: Record<TipoPersona, TipoDocumento[]> = {
  NATURAL: ['DNI', 'CE'],
  JURIDICA: ['RUC'],
};

// Validadores del número de documento según su tipo
export function reglasDocumento(tipo: TipoDocumento): ValidatorFn[] {
  return [Validators.required, Validators.pattern(DOCUMENTOS[tipo].patron)];
}

// Etiquetas y estilos de la interfaz (clases completas, para que Tailwind las detecte)
export const TIPOS_UI: Record<TipoPersona, string> = {
  NATURAL: 'Natural',
  JURIDICA: 'Jurídica',
};

export const ESTADOS_UI: Record<EstadoPersona, { texto: string; clases: string }> = {
  ACTIVO: { texto: 'Activo', clases: 'bg-emerald-100 text-emerald-800' },
  INACTIVO: { texto: 'Inactivo', clases: 'bg-slate-100 text-slate-600' },
};

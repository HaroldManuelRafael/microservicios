import { FormControl } from '@angular/forms';
import { reglasDocumento } from './persona-reglas';

describe('reglasDocumento', () => {
  it('valida DNI de ocho dígitos y rechaza longitud incorrecta', () => {
    const control = new FormControl('12345678', reglasDocumento('DNI'));
    expect(control.valid).toBe(true);
    control.setValue('1234567');
    expect(control.invalid).toBe(true);
  });

  it('acepta CE entre 6 y 12 caracteres según People API', () => {
    const control = new FormControl('AB1234', reglasDocumento('CE'));
    expect(control.valid).toBe(true);
    control.setValue('12345');
    expect(control.invalid).toBe(true);
  });

  it('valida RUC de 11 dígitos para una persona jurídica', () => {
    const control = new FormControl('20123456789', reglasDocumento('RUC'));
    expect(control.valid).toBe(true);
  });
});

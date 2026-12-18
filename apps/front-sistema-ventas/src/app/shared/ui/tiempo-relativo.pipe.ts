import { Pipe, PipeTransform } from '@angular/core';

const RTF = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

@Pipe({ name: 'tiempoRelativo' })
export class TiempoRelativoPipe implements PipeTransform {
  transform(iso: string): string {
    const seg = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
    const abs = Math.abs(seg);

    let texto: string;
    if (abs < 60) texto = 'hace un instante';
    else if (abs < 3600) texto = RTF.format(Math.round(seg / 60), 'minute');
    else if (abs < 86400) texto = RTF.format(Math.round(seg / 3600), 'hour');
    else texto = RTF.format(Math.round(seg / 86400), 'day');

    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}
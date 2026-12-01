import { Component, OnInit, signal } from '@angular/core';
import { Menu } from '../../component/menu/menu';
import { Tabla } from '../../component/tabla/tabla';
import { ApiServiceTs, FormData, MecanicoRegistro } from '../../service/api-service';
import { FormField, Formulario } from '../../component/formulario/formulario';

const MECANICOS_LOCALES_KEY = 'taller-mecanicos-locales';
const MECANICOS_ELIMINADOS_KEY = 'taller-mecanicos-eliminados';

function readStoredArray(key: string): unknown[] {
  try {
    const value = localStorage.getItem(key);
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

@Component({
  imports: [Menu, Tabla, Formulario],
  selector: 'app-mecanico',
  templateUrl: './mecanico.html',
})
export class Mecanico implements OnInit {
  data = signal<MecanicoRegistro[]>([]);
  cargando = signal(true);
  mensaje = signal<string | null>(null);
  mostrarFormulario = signal(false);
  resetKey = signal(0);
  campos: FormField[] = [
    { key: 'nombre', label: 'Nombre', type: 'text' },
    { key: 'apellido', label: 'Apellido', type: 'text' },
    { key: 'telefono', label: 'Teléfono', type: 'tel' },
  ];

  constructor(private readonly apiService: ApiServiceTs) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.apiService.getMecanicos().subscribe({
      next: (result: MecanicoRegistro[]) => {
        const eliminados = new Set(
          readStoredArray(MECANICOS_ELIMINADOS_KEY).map((id) => String(id)),
        );
        const locales = readStoredArray(MECANICOS_LOCALES_KEY)
          .filter((item): item is MecanicoRegistro =>
            item !== null && typeof item === 'object',
          );
        this.data.set([
          ...result.filter((mecanico) => !eliminados.has(String(mecanico.id))),
          ...locales,
        ]);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        console.error('Error al cargar mecánicos:', err);
        this.mensaje.set('No se pudieron cargar los mecánicos. Verifica la conexión con la API.');
        this.cargando.set(false);
      },
    });
  }

  columnasMecanicos = [
    { key: 'id', header: 'ID' },
    { key: 'nombre', header: 'Nombre' },
    { key: 'apellido', header: 'Apellido' },
    { key: 'telefono', header: 'Teléfono' },
  ];

  agregar(): void {
    this.mostrarFormulario.update((value) => !value);
  }

  guardar(datos: FormData): void {
    const locales = readStoredArray(MECANICOS_LOCALES_KEY);
    const ids = locales
      .map((item) => item && typeof item === 'object' ? Number((item as Record<string, unknown>)['id']) : 0)
      .filter((id) => id < 0);
    const id = ids.length ? Math.min(...ids) - 1 : -1;
    const mecanico: MecanicoRegistro = {
      id,
      nombre: String(datos['nombre'] ?? ''),
      apellido: String(datos['apellido'] ?? ''),
      telefono: String(datos['telefono'] ?? ''),
    };

    localStorage.setItem(MECANICOS_LOCALES_KEY, JSON.stringify([...locales, mecanico]));
    this.resetKey.update((value) => value + 1);
    this.mostrarFormulario.set(false);
    this.mensaje.set(null);
    this.cargar();
  }

  eliminar(mecanico: MecanicoRegistro): void {
    if (!window.confirm(`¿Eliminar a ${mecanico.nombre} ${mecanico.apellido}?`)) {
      return;
    }

    const locales = readStoredArray(MECANICOS_LOCALES_KEY).filter(
      (item) =>
        item === null ||
        typeof item !== 'object' ||
        String((item as Record<string, unknown>)['id']) !== String(mecanico.id),
    );
    localStorage.setItem(MECANICOS_LOCALES_KEY, JSON.stringify(locales));

    if (Number(mecanico.id) >= 0) {
      const eliminados = readStoredArray(MECANICOS_ELIMINADOS_KEY);
      localStorage.setItem(
        MECANICOS_ELIMINADOS_KEY,
        JSON.stringify([...new Set([...eliminados.map(String), String(mecanico.id)])]),
      );
    }
    this.cargar();
  }
}

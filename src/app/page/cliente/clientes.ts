import { Component, signal } from '@angular/core';
import { FormField, Formulario } from '../../component/formulario/formulario';
import { Menu } from '../../component/menu/menu';
import { Tabla } from '../../component/tabla/tabla';
import { ApiId, ApiServiceTs, FormData } from '../../service/api-service';

function isApiId(value: unknown): value is ApiId {
  return (
    typeof value === 'number' ||
    (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value)))
  );
}

function readClientId(response: unknown): ApiId | undefined {
  if (isApiId(response)) {
    return response;
  }
  if (response === null || typeof response !== 'object') {
    return undefined;
  }

  const record = response as Record<string, unknown>;
  for (const key of ['id', 'id_cliente', 'idcliente', 'insert_id']) {
    const id = record[key];
    if (isApiId(id)) {
      return id;
    }
  }

  const data = record['data'];
  return data !== null && typeof data === 'object' ? readClientId(data) : undefined;
}

@Component({
  imports: [Menu, Formulario,Tabla],
  selector: 'app-clientes',
  templateUrl: './clientes.html',
})
export class Clientes {
  resetKey = signal(0);
  mensaje = signal<{ texto: string; tipo: 'success' | 'warning' | 'danger' } | null>(null);
  data = signal<any[]>([]);

  campos: FormField[] = [
    { key: 'nombre', label: 'Nombre', type: 'text' },
    { key: 'apellido', label: 'Apellido', type: 'text' },
    { key: 'telefono', label: 'Teléfono', type: 'tel' },
    { key: 'email', label: 'Correo electrónico', type: 'email' },
  ];

  columnas = [    
    { key: 'nombre', header: 'Nombre' },
    { key: 'apellido', header: 'Apodo' },
    { key: 'telefono', header: 'Telefono' },
  ];

  constructor(private readonly apiService: ApiServiceTs) {}

    ngOnInit(): void {
      this.cargar();
    }
  
   cargar(){
    this.apiService.getClientes().subscribe({
      next: (result) => {
        console.log(result);
        this.data.set(result);
      },
      error: (err) => {
        console.log(err);
      }
    });
  }

  guardar(datos: FormData): void {
    this.apiService.guardarCliente(datos).subscribe({
      next: (respuesta: unknown) => {
        this.resetKey.update((value) => value + 1);
        const id = readClientId(respuesta);
        this.mensaje.set(
          id === undefined
            ? {
                texto:
                  'Cliente guardado, pero la API no devolvió su ID. Solicítalo antes de registrar un vehículo.',
                tipo: 'warning',
              }
            : {
                texto: `Cliente guardado. Su ID es ${id}; úsalo al registrar el vehículo.`,
                tipo: 'success',
              },
        );
      },
      error: (err: unknown) => {
        console.error('Error al guardar cliente:', err);
        this.mensaje.set({
          texto: 'No se pudo guardar el cliente. Verifica los datos y la conexión con la API.',
          tipo: 'danger',
        });
      },
    });
  }
}

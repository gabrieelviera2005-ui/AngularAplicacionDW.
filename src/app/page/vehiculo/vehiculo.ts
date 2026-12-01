import { Component, computed, OnInit, signal } from '@angular/core';
import { FormField, Formulario } from '../../component/formulario/formulario';
import { Menu } from '../../component/menu/menu';
import { Tabla } from '../../component/tabla/tabla';
import { ApiServiceTs, FormData, VehiculoRegistro } from '../../service/api-service';

@Component({
  imports: [Menu, Tabla, Formulario],
  selector: 'app-vehiculo',
  templateUrl: './vehiculo.html',
})
export class Vehiculo implements OnInit {
  lista = true;
  data = signal<VehiculoRegistro[]>([]);
  cargando = signal(true);
  resetKey = signal(0);
  mensaje = signal<{ texto: string; tipo: 'success' | 'danger' } | null>(null);
  private readonly idsIniciales = signal<Set<string>>(new Set());
  private historialInicialCargado = false;
  registrosVisibles = computed(() =>
    this.data().filter((vehiculo) => !this.idsIniciales().has(String(vehiculo.id))),
  );

  columnas = [
    { key: 'id', header: 'ID' },
    { key: 'marca', header: 'Marca' },
    { key: 'modelo', header: 'Modelo' },
    { key: 'anho', header: 'Año' },
    { key: 'id_cliente', header: 'ID del cliente' },
  ];

  campos: FormField[] = [
    { key: 'marca', label: 'Marca', type: 'text', placeholder: 'Ej. Toyota' },
    { key: 'modelo', label: 'Modelo', type: 'text', placeholder: 'Ej. Corolla' },
    { key: 'anho', label: 'Año', type: 'number', min: 1886, step: 1 },
    { key: 'id_cliente', label: 'ID del cliente', type: 'number', min: 1, step: 1 },
  ];

  constructor(private readonly apiService: ApiServiceTs) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.apiService.getVehiculos().subscribe({
      next: (result: VehiculoRegistro[]) => {
        if (!this.historialInicialCargado) {
          this.idsIniciales.set(new Set(result.map((vehiculo) => String(vehiculo.id))));
          this.historialInicialCargado = true;
        }
        this.data.set(result);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        console.error('Error al cargar vehículos:', err);
        this.mensaje.set({
          texto: 'No se pudieron cargar los vehículos. Verifica la conexión con la API.',
          tipo: 'danger',
        });
        this.cargando.set(false);
      },
    });
  }

  guardar(datos: FormData): void {
    this.apiService.guardarVehiculo(datos).subscribe({
      next: () => {
        this.resetKey.update((value) => value + 1);
        this.lista = true;
        this.mensaje.set({ texto: 'Vehículo guardado correctamente.', tipo: 'success' });
        this.cargar();
      },
      error: (err: unknown) => {
        console.error('Error al guardar vehículo:', err);
        this.mensaje.set({
          texto:
            'No se pudo guardar el vehículo. Verifica que el ID del cliente exista y que la conexión con la API funcione.',
          tipo: 'danger',
        });
      },
    });
  }

  mostrar(): void {
    this.lista = !this.lista;
  }
}

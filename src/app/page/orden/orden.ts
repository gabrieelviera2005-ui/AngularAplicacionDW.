import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { FormField, Formulario } from '../../component/formulario/formulario';
import { Menu } from '../../component/menu/menu';
import { Tabla } from '../../component/tabla/tabla';
import {
  ApiId,
  ApiServiceTs,
  FormData,
  MecanicoRegistro,
  ServicioRegistro,
  VehiculoRegistro,
} from '../../service/api-service';

function getServiceSaveError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No se pudo conectar con la API. Verifica la conexión e inténtalo nuevamente.';
    }

    const body = error.error;
    const message =
      typeof body === 'object' && body !== null
        ? (body as Record<string, unknown>)['message']
        : undefined;

    if (typeof message === 'string' && message.trim() !== '') {
      return `La API rechazó el servicio (HTTP ${error.status}): ${message}`;
    }

    return `La API rechazó el servicio (HTTP ${error.status}). Verifica los datos enviados.`;
  }

  return error instanceof Error
    ? `No se pudo guardar el servicio: ${error.message}`
    : 'No se pudo guardar el servicio. Verifica los datos y la conexión con la API.';
}

const SERVICIOS_LOCAL_KEY = 'taller-servicios-locales';

function readLocalOverrides(): Record<string, Partial<ServicioRegistro>> {
  try {
    const value = localStorage.getItem(SERVICIOS_LOCAL_KEY);
    const parsed = value ? JSON.parse(value) : {};
    return parsed !== null && typeof parsed === 'object'
      ? parsed as Record<string, Partial<ServicioRegistro>>
      : {};
  } catch {
    return {};
  }
}

function saveLocalOverrides(overrides: Record<string, Partial<ServicioRegistro>>): void {
  localStorage.setItem(SERVICIOS_LOCAL_KEY, JSON.stringify(overrides));
}

@Component({
  imports: [Menu, Tabla, Formulario],
  selector: 'app-orden',
  templateUrl: './orden.html',
})
export class Orden implements OnInit {
  lista = true;
  data = signal<ServicioRegistro[]>([]);
  vehiculos = signal<VehiculoRegistro[]>([]);
  mecanicos = signal<MecanicoRegistro[]>([]);
  vehiculoSeleccionado = signal('');
  serviciosFiltrados = computed(() => {
    const vehiculoId = this.vehiculoSeleccionado();
    return vehiculoId
      ? this.data().filter((servicio) => String(servicio.id_vehiculo ?? '') === vehiculoId)
      : this.data();
  });
  cargando = signal(true);
  resetKey = signal(0);
  mensaje = signal<{ texto: string; tipo: 'success' | 'danger' } | null>(null);
  cerrandoServicio = signal<ApiId | null>(null);
  fechaSalida = signal('');
  estadoCierre = signal('finalizado');

  columnas = [
    { key: 'id', header: 'ID' },
    { key: 'id_vehiculo', header: 'ID del vehículo' },
    { key: 'id_mecanico', header: 'ID del mecánico' },
    { key: 'descripcion', header: 'Descripción' },
    { key: 'costo', header: 'Costo' },
    { key: 'estado', header: 'Estado' },
    { key: 'fecha_ingreso', header: 'Fecha de ingreso' },
    { key: 'fecha_salida', header: 'Fecha de salida' },
  ];

  campos = computed<FormField[]>(() => [
    {
      key: 'idvehiculo',
      label: 'Vehículo',
      type: 'select',
      options: this.vehiculos().map((vehiculo) => ({
        label: `${vehiculo.marca} ${vehiculo.modelo} (#${vehiculo.id})`,
        value: vehiculo.id,
      })),
    },
    {
      key: 'idmecanico',
      label: 'Mecánico',
      type: 'select',
      options: this.mecanicos().map((mecanico) => ({
        label: `${mecanico.nombre} ${mecanico.apellido}`,
        value: mecanico.id,
      })),
    },
    { key: 'descripcion', label: 'Descripción', type: 'textarea' },
    { key: 'costo', label: 'Costo', type: 'number', min: 0, step: 0.01 },
    {
      key: 'estado',
      label: 'Estado',
      type: 'select',
      options: [
        { label: 'Recibido', value: 'recibido' },
        { label: 'En reparación', value: 'en reparación' },
        { label: 'Finalizado', value: 'finalizado' },
      ],
    },
    { key: 'fechaingreso', label: 'Fecha de ingreso', type: 'date', value: new Date().toISOString().slice(0, 10) },
    { key: 'fechasalida', label: 'Fecha de salida', type: 'date' },
  ]);

  constructor(private readonly apiService: ApiServiceTs) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({
      servicios: this.apiService.getServicios(),
      vehiculos: this.apiService.getVehiculos(),
      mecanicos: this.apiService.getMecanicos(),
    }).subscribe({
      next: ({ servicios, vehiculos, mecanicos }) => {
        const overrides = readLocalOverrides();
        this.data.set(
          servicios.map((servicio) => ({
            ...servicio,
            ...overrides[String(servicio.id)],
          })),
        );
        this.vehiculos.set(vehiculos);
        this.mecanicos.set(mecanicos);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        console.error('Error al cargar datos de servicios:', err);
        this.mensaje.set({
          texto: 'No se pudieron cargar los datos de servicios. Verifica la conexión con la API.',
          tipo: 'danger',
        });
        this.cargando.set(false);
      },
    });
  }

  guardar(datos: FormData): void {
    this.apiService.guardarServicio({
      ...datos,
      fecha_salida: datos['fechasalida'] ?? null,
    }).subscribe({
      next: (respuesta: unknown) => {
        const record =
          respuesta !== null && typeof respuesta === 'object'
            ? respuesta as Record<string, unknown>
            : null;
        const idValue = record
          ? (record['id'] ?? record['insert_id'] ?? record['id_servicio'])
          : undefined;
        if (typeof idValue === 'number' || typeof idValue === 'string') {
          const overrides = readLocalOverrides();
          overrides[String(idValue)] = {
            fecha_ingreso: typeof datos['fechaingreso'] === 'string'
              ? datos['fechaingreso']
              : undefined,
            fecha_salida: typeof datos['fechasalida'] === 'string'
              ? datos['fechasalida']
              : null,
            estado: typeof datos['estado'] === 'string'
              ? datos['estado']
              : 'recibido',
          };
          saveLocalOverrides(overrides);
        }
        this.resetKey.update((value) => value + 1);
        this.lista = true;
        this.mensaje.set({ texto: 'Servicio guardado correctamente.', tipo: 'success' });
        this.cargar();
      },
      error: (err: unknown) => {
        console.error('Error al guardar servicio:', err);
        this.mensaje.set({
          texto: getServiceSaveError(err),
          tipo: 'danger',
        });
      },
    });
  }

  mostrar(): void {
    this.lista = !this.lista;
  }

  seleccionarVehiculo(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.vehiculoSeleccionado.set(target.value);
    }
  }

  iniciarCierre(servicio: ServicioRegistro): void {
    this.cerrandoServicio.set(servicio.id);
    this.fechaSalida.set(
      typeof servicio.fecha_salida === 'string' && servicio.fecha_salida
        ? servicio.fecha_salida
        : new Date().toISOString().slice(0, 10),
    );
    this.estadoCierre.set(servicio.estado || 'finalizado');
  }

  cancelarCierre(): void {
    this.cerrandoServicio.set(null);
  }

  guardarSalida(): void {
    const id = this.cerrandoServicio();
    if (id === null || !this.fechaSalida()) {
      return;
    }

    const overrides = readLocalOverrides();
    overrides[String(id)] = {
      ...(overrides[String(id)] ?? {}),
      fecha_salida: this.fechaSalida(),
      estado: this.estadoCierre(),
    };
    saveLocalOverrides(overrides);

    this.data.update((servicios) =>
      servicios.map((servicio) =>
        String(servicio.id) === String(id)
          ? { ...servicio, fecha_salida: this.fechaSalida(), estado: this.estadoCierre() }
          : servicio,
      ),
    );
    this.cerrandoServicio.set(null);
    this.mensaje.set({
      texto: 'Fecha de salida y estado actualizados en este navegador.',
      tipo: 'success',
    });
  }
}

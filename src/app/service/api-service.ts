import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

export type ApiId = number | string;
export type FormData = Record<string, string | number | null>;

export interface MecanicoRegistro {
  [key: string]: unknown;
  id: ApiId;
  nombre: string;
  apellido: string;
  telefono: string;
}

export interface VehiculoRegistro {
  [key: string]: unknown;
  id: ApiId;
  marca: string;
  modelo: string;
  anho: number | string;
  id_cliente: ApiId;
}

export interface ServicioRegistro {
  [key: string]: unknown;
  id: ApiId;
  id_vehiculo?: ApiId;
  id_mecanico?: ApiId;
  costo: number | string;
  descripcion: string;
  estado: string;
  fecha_ingreso?: string;
  fecha_salida?: string | null;
}

function readApiId(record: Record<string, unknown>, ...keys: string[]): ApiId | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
  }
  return undefined;
}

function readApiText(record: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string') {
      return value;
    }
  }
  return undefined;
}

@Injectable({ providedIn: 'root' })
export class ApiServiceTs {
  private readonly apiUrl = 'http://vmi3607581.contaboserver.net/taller';
  private readonly http = inject(HttpClient);

  getMecanicos() {
    return this.http.get<MecanicoRegistro[]>(`${this.apiUrl}/lista`);
  }

  getClientes() {
    return this.http.get<MecanicoRegistro[]>(`${this.apiUrl}/clientes`);
  }


  guardarCliente(datos: FormData) {
    return this.http.post<unknown>(`${this.apiUrl}/nuevo_cliente`, datos);
  }

  getVehiculos() {
    return this.http.get<VehiculoRegistro[]>(`${this.apiUrl}/vehiculos`);
  }

  guardarVehiculo(datos: FormData) {
    return this.http.post<unknown>(`${this.apiUrl}/nuevo_vehiculo`, datos);
  }

  getServicios() {
    return this.http.get<ServicioRegistro[]>(`${this.apiUrl}/servicios`).pipe(
      map((servicios) =>
        servicios.map((servicio) => {
          const id = readApiId(servicio, 'id');
          if (id === undefined) {
            throw new Error('La API devolvió un servicio sin identificador.');
          }

          return {
            ...servicio,
            id,
            id_vehiculo: readApiId(servicio, 'id_vehiculo', 'idvehículo', 'idvehiculo'),
            id_mecanico: readApiId(servicio, 'id_mecanico', 'idmecanico'),
            fecha_ingreso: readApiText(servicio, 'fecha_ingreso', 'fechaingreso'),
            fecha_salida: readApiText(servicio, 'fecha_salida', 'fechasalida') ?? null,
          };
        })
      )
    );
  }

  guardarServicio(datos: FormData) {
    return this.http.post<unknown>(`${this.apiUrl}/nuevo_servicio`, datos);
  }
}

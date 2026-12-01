import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ApiServiceTs } from './api-service';

describe('ApiServiceTs', () => {
  let apiService: ApiServiceTs;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    apiService = TestBed.inject(ApiServiceTs);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('uses the documented API routes for list requests', () => {
    apiService.getMecanicos().subscribe();
    apiService.getVehiculos().subscribe();
    apiService.getServicios().subscribe();

    const mechanics = httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/lista'
    );
    const vehicles = httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/vehiculos'
    );
    const services = httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/servicios'
    );

    expect([mechanics.request.method, vehicles.request.method, services.request.method])
      .toEqual(['GET', 'GET', 'GET']);
    mechanics.flush([]);
    vehicles.flush([]);
    services.flush([]);
  });

  it('maps service fields from the database schema and documented API names', () => {
    let result: unknown;
    apiService.getServicios().subscribe((servicios) => {
      result = servicios;
    });

    httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/servicios'
    ).flush([
      {
        id: 8,
        id_vehiculo: 2,
        id_mecanico: 3,
        costo: 40,
        descripcion: 'Revisión',
        estado: 'recibido',
        fecha_ingreso: '2026-11-27',
        fecha_salida: null,
      },
      {
        id: 9,
        idvehículo: 4,
        idmecanico: 5,
        costo: 50,
        descripcion: 'Diagnóstico',
        estado: 'recibido',
        fechaingreso: '2026-11-27',
      },
    ]);

    expect(result).toEqual([
      {
        id: 8,
        id_vehiculo: 2,
        id_mecanico: 3,
        costo: 40,
        descripcion: 'Revisión',
        estado: 'recibido',
        fecha_ingreso: '2026-11-27',
        fecha_salida: null,
      },
      {
        id: 9,
        idvehículo: 4,
        idmecanico: 5,
        costo: 50,
        descripcion: 'Diagnóstico',
        estado: 'recibido',
        fechaingreso: '2026-11-27',
        id_vehiculo: 4,
        id_mecanico: 5,
        fecha_ingreso: '2026-11-27',
        fecha_salida: null,
      },
    ]);
  });

  it('sends form data to the documented create routes', () => {
    const client = { nombre: 'Ana', apellido: 'López', telefono: '5555', email: 'ana@example.com' };
    const vehicle = { marca: 'Toyota', modelo: 'Corolla', anho: 2020, id_cliente: 1 };
    const service = {
      'idvehículo': 2,
      idmecanico: 3,
      costo: 25,
      descripcion: 'Cambio de aceite',
      estado: 'recibido',
      fechaingreso: '2026-11-27',
    };

    apiService.guardarCliente(client).subscribe();
    apiService.guardarVehiculo(vehicle).subscribe();
    apiService.guardarServicio(service).subscribe();

    const clientRequest = httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/nuevo_cliente'
    );
    const vehicleRequest = httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/nuevo_vehiculo'
    );
    const serviceRequest = httpTesting.expectOne(
      'http://vmi3607581.contaboserver.net/taller/nuevo_servicio'
    );

    expect(clientRequest.request.method).toBe('POST');
    expect(clientRequest.request.body).toEqual(client);
    expect(vehicleRequest.request.method).toBe('POST');
    expect(vehicleRequest.request.body).toEqual(vehicle);
    expect(serviceRequest.request.method).toBe('POST');
    expect(serviceRequest.request.body).toEqual(service);
    clientRequest.flush({});
    vehicleRequest.flush({});
    serviceRequest.flush({});
  });
});

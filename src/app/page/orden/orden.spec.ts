import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { Orden } from './orden';
import { ApiServiceTs, FormData } from '../../service/api-service';

describe('Orden', () => {
  let component: Orden;
  let fixture: ComponentFixture<Orden>;
  let guardarServicio: (datos: FormData) => Observable<unknown>;

  beforeEach(async () => {
    guardarServicio = () => of({});
    await TestBed.configureTestingModule({
      imports: [Orden],
      providers: [
        provideRouter([]),
        {
          provide: ApiServiceTs,
          useValue: {
            getServicios: () => of([]),
            getVehiculos: () => of([]),
            getMecanicos: () => of([]),
            guardarServicio: (datos: FormData) => guardarServicio(datos),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Orden);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters services by vehicle and restores the full list when cleared', () => {
    component.data.set([
      { id: 1, id_vehiculo: 2, costo: 40, descripcion: 'Revisión', estado: 'recibido' },
      { id: 2, id_vehiculo: 3, costo: 50, descripcion: 'Diagnóstico', estado: 'recibido' },
    ]);

    component.vehiculoSeleccionado.set('2');
    expect(component.serviciosFiltrados().map((servicio) => servicio.id)).toEqual([1]);

    component.vehiculoSeleccionado.set('');
    expect(component.serviciosFiltrados()).toHaveLength(2);
  });

  it('shows the API status and message when saving a service fails', () => {
    guardarServicio = () =>
      throwError(
        () =>
          new HttpErrorResponse({
            status: 500,
            error: { message: 'El vehículo seleccionado no existe.' },
          }),
      );

    component.guardar({});

    expect(component.mensaje()?.texto).toContain('HTTP 500');
    expect(component.mensaje()?.texto).toContain('El vehículo seleccionado no existe.');
  });
});

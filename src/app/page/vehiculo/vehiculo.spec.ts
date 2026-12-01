import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Vehiculo } from './vehiculo';
import { ApiServiceTs, VehiculoRegistro } from '../../service/api-service';

describe('Vehiculo', () => {
  let component: Vehiculo;
  let fixture: ComponentFixture<Vehiculo>;
  let vehiculosResponse: VehiculoRegistro[];

  beforeEach(async () => {
    vehiculosResponse = [
      { id: 2, marca: 'Toyota', modelo: 'Corolla', anho: 1886, id_cliente: 2 },
      { id: 2, marca: 'Toyota', modelo: 'Corolla', anho: 1886, id_cliente: 2 },
    ];
    await TestBed.configureTestingModule({
      imports: [Vehiculo],
      providers: [
        provideRouter([]),
        {
          provide: ApiServiceTs,
          useValue: { getVehiculos: () => of(vehiculosResponse) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Vehiculo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('hides vehicles already in the API from the table', () => {
    expect(component.registrosVisibles()).toEqual([]);
  });

  it('shows vehicles created after the initial API load', () => {
    const newVehicle = {
      id: 3,
      marca: 'Honda',
      modelo: 'Civic',
      anho: 2020,
      id_cliente: 4,
    };
    vehiculosResponse = [...vehiculosResponse, newVehicle];

    component.cargar();

    expect(component.registrosVisibles()).toEqual([newVehicle]);
  });
});

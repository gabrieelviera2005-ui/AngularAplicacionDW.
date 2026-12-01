import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { ApiServiceTs, FormData } from '../../service/api-service';
import { Clientes } from './clientes';

describe('Clientes', () => {
  let response: unknown;
  let component: Clientes;

  beforeEach(async () => {
    response = undefined;
    await TestBed.configureTestingModule({
      imports: [Clientes],
      providers: [
        provideRouter([]),
        {
          provide: ApiServiceTs,
          useValue: {
            guardarCliente: (_datos: FormData) => of(response),
          },
        },
      ],
    }).compileComponents();

    component = TestBed.createComponent(Clientes).componentInstance;
  });

  it('shows the client ID returned by the API', () => {
    response = { data: { id: 42 } };

    component.guardar({ nombre: 'Ana' });

    expect(component.mensaje()).toEqual({
      texto: 'Cliente guardado. Su ID es 42; úsalo al registrar el vehículo.',
      tipo: 'success',
    });
  });

  it('warns when the API saves a client without returning its ID', () => {
    response = { success: true };

    component.guardar({ nombre: 'Ana' });

    expect(component.mensaje()?.tipo).toBe('warning');
    expect(component.mensaje()?.texto).toContain('la API no devolvió su ID');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Mecanico } from './mecanico';
import { ApiServiceTs } from '../../service/api-service';

describe('Mecanico', () => {
  let component: Mecanico;
  let fixture: ComponentFixture<Mecanico>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Mecanico],
      providers: [provideRouter([]),
        {
          provide: ApiServiceTs,
          useValue: { getMecanicos: () => of([]) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Mecanico);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

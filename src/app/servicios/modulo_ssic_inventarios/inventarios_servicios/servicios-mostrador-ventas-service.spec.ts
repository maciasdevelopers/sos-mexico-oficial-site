import { TestBed } from '@angular/core/testing';

import { ServiciosMostradorVentasService } from './servicios-mostrador-ventas-service';

describe('ServiciosMostradorVentasService', () => {
  let service: ServiciosMostradorVentasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ServiciosMostradorVentasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { ServiciosVentasService } from './servicios-ventas-service';

describe('ServiciosVentasService', () => {
  let service: ServiciosVentasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ServiciosVentasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

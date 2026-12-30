import { TestBed } from '@angular/core/testing';

import { ServiciosComprasService } from './servicios-compras-service';

describe('ServiciosComprasService', () => {
  let service: ServiciosComprasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ServiciosComprasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

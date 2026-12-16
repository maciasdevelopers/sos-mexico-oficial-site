import { TestBed } from '@angular/core/testing';

import { IngresosGuard } from './ingresos-guard';

describe('IngresosGuard', () => {
  let service: IngresosGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IngresosGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

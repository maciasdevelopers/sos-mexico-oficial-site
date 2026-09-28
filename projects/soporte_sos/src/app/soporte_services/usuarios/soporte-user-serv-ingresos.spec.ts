import { TestBed } from '@angular/core/testing';

import { SoporteUserServIngresos } from './soporte-user-serv-ingresos';

describe('SoporteUserServIngresos', () => {
  let service: SoporteUserServIngresos;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServIngresos);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

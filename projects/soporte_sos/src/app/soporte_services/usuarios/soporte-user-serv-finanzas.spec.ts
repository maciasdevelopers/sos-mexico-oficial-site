import { TestBed } from '@angular/core/testing';

import { SoporteUserServFinanzas } from './soporte-user-serv-finanzas';

describe('SoporteUserServFinanzas', () => {
  let service: SoporteUserServFinanzas;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServFinanzas);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

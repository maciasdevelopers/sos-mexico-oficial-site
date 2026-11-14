import { TestBed } from '@angular/core/testing';

import { SoporteUserServGerencia } from './soporte-user-serv-gerencia';

describe('SoporteUserServGerencia', () => {
  let service: SoporteUserServGerencia;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServGerencia);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

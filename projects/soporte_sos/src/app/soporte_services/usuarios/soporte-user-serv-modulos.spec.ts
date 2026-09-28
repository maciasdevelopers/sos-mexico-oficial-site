import { TestBed } from '@angular/core/testing';

import { SoporteUserServModulos } from './soporte-user-serv-modulos';

describe('SoporteUserServModulos', () => {
  let service: SoporteUserServModulos;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServModulos);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

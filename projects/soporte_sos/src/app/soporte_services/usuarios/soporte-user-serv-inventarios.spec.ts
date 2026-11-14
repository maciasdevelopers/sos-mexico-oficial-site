import { TestBed } from '@angular/core/testing';

import { SoporteUserServInventarios } from './soporte-user-serv-inventarios';

describe('SoporteUserServInventarios', () => {
  let service: SoporteUserServInventarios;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServInventarios);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

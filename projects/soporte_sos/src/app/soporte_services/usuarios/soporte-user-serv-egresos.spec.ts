import { TestBed } from '@angular/core/testing';

import { SoporteUserServEgresos } from './soporte-user-serv-egresos';

describe('SoporteUserServEgresos', () => {
  let service: SoporteUserServEgresos;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServEgresos);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

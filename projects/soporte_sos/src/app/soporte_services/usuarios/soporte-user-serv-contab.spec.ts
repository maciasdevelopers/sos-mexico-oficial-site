import { TestBed } from '@angular/core/testing';

import { SoporteUserServContab } from './soporte-user-serv-contab';

describe('SoporteUserServContab', () => {
  let service: SoporteUserServContab;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServContab);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { SoporteUserServProduction } from './soporte-user-serv-production';

describe('SoporteUserServProduction', () => {
  let service: SoporteUserServProduction;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServProduction);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { SoporteUserServTecInfo } from './soporte-user-serv-tec-info';

describe('SoporteUserServTecInfo', () => {
  let service: SoporteUserServTecInfo;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServTecInfo);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

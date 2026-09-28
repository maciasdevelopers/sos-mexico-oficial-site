import { TestBed } from '@angular/core/testing';

import { SoporteUserServVHumano } from './soporte-user-serv-vhumano';

describe('SoporteUserServVHumano', () => {
  let service: SoporteUserServVHumano;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoporteUserServVHumano);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { EgresosGuard } from './egresos-guard';

describe('EgresosGuard', () => {
  let service: EgresosGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EgresosGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

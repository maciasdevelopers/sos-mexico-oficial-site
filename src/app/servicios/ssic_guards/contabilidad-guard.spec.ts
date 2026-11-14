import { TestBed } from '@angular/core/testing';

import { ContabilidadGuard } from './contabilidad-guard';

describe('ContabilidadGuard', () => {
  let service: ContabilidadGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContabilidadGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

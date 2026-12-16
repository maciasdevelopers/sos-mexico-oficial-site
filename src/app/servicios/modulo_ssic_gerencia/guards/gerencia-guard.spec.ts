import { TestBed } from '@angular/core/testing';

import { GerenciaGuard } from './gerencia-guard';

describe('GerenciaGuard', () => {
  let service: GerenciaGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GerenciaGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

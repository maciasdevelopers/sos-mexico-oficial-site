import { TestBed } from '@angular/core/testing';

import { ProductionProcessGuard } from './production-process-guard';

describe('ProductionProcessGuard', () => {
  let service: ProductionProcessGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductionProcessGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

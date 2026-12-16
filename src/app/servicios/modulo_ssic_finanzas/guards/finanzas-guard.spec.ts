import { TestBed } from '@angular/core/testing';

import { FinanzasGuard } from './finanzas-guard';

describe('FinanzasGuard', () => {
  let service: FinanzasGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FinanzasGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

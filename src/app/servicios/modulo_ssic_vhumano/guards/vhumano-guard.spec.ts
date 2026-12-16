import { TestBed } from '@angular/core/testing';

import { VhumanoGuard } from './vhumano-guard';

describe('VhumanoGuard', () => {
  let service: VhumanoGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VhumanoGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { SecurityArkManager } from './security-ark-manager';

describe('SecurityArkManager', () => {
  let service: SecurityArkManager;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SecurityArkManager);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

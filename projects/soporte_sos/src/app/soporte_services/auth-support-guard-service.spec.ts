import { TestBed } from '@angular/core/testing';

import { AuthSupportGuardService } from './auth-support-guard-service';

describe('AuthSupportGuardService', () => {
  let service: AuthSupportGuardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthSupportGuardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

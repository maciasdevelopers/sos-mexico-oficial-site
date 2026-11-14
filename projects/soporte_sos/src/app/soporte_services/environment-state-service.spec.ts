import { TestBed } from '@angular/core/testing';

import { EnvironmentStateService } from './environment-state-service';

describe('EnvironmentStateService', () => {
  let service: EnvironmentStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EnvironmentStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

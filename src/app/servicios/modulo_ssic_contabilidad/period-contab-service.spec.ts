import { TestBed } from '@angular/core/testing';

import { PeriodContabService } from './period-contab-service';

describe('PeriodContabService', () => {
  let service: PeriodContabService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PeriodContabService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

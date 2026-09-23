import { TestBed } from '@angular/core/testing';

import { TecInfoGuard } from './tec-info-guard';

describe('TecInfoGuard', () => {
  let service: TecInfoGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TecInfoGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

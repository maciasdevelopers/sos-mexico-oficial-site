import { TestBed } from '@angular/core/testing';

import { FNZSSoliCancelacionService } from './fnzssoli-cancelacion-service';

describe('FNZSSoliCancelacionService', () => {
  let service: FNZSSoliCancelacionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FNZSSoliCancelacionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

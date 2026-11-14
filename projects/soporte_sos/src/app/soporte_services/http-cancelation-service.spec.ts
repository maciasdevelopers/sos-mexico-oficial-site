import { TestBed } from '@angular/core/testing';

import { HttpCancelationService } from './http-cancelation-service';

describe('HttpCancelationService', () => {
  let service: HttpCancelationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HttpCancelationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

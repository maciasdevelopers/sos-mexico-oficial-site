import { TestBed } from '@angular/core/testing';

import { UsoCFDIService } from './uso-cfdi.service';

describe('UsoCFDIService', () => {
  let service: UsoCFDIService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsoCFDIService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { MatIzeServiceService } from './mat-ize-service.service';

describe('MatIzeServiceService', () => {
  let service: MatIzeServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MatIzeServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

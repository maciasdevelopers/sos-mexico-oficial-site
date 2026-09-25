import { TestBed } from '@angular/core/testing';

import { ConfigJSService } from './config-jsservice';

describe('ConfigJSService', () => {
  let service: ConfigJSService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConfigJSService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

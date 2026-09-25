import { TestBed } from '@angular/core/testing';

import { ConfigCSSService } from './config-cssservice';

describe('ConfigCSSService', () => {
  let service: ConfigCSSService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConfigCSSService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

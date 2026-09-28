import { TestBed } from '@angular/core/testing';

import { ThemeTemplateService } from './theme-template-service';

describe('ThemeTemplateService', () => {
  let service: ThemeTemplateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeTemplateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { SupportSesionService } from './support-sesion-service';

describe('SupportSesionService', () => {
  let service: SupportSesionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SupportSesionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

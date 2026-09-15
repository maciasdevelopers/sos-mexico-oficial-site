import { TestBed } from '@angular/core/testing';

import { ModulosUserService } from './modulos-user-service';

describe('ModulosUserService', () => {
  let service: ModulosUserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ModulosUserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

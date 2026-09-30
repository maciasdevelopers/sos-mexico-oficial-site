import { TestBed } from '@angular/core/testing';

import { EmpresasSupportService } from './empresas-support-service';

describe('EmpresasSupportService', () => {
  let service: EmpresasSupportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmpresasSupportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

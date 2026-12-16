import { TestBed } from '@angular/core/testing';

import { ContabilidadReportesService } from './contabilidad-reportes-service';

describe('ContabilidadReportesService', () => {
  let service: ContabilidadReportesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContabilidadReportesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

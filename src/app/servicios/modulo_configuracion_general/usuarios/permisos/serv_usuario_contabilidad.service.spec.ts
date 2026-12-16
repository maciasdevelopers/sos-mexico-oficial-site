import { TestBed } from '@angular/core/testing';

import { UserContabilidadService } from './serv_usuario_contabilidad';

describe('UserContabilidadService', () => {
  let service: UserContabilidadService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserContabilidadService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { UserGerenciaService } from './serv_usuario_gerencia';

describe('UserGerenciaService', () => {
  let service: UserGerenciaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserGerenciaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

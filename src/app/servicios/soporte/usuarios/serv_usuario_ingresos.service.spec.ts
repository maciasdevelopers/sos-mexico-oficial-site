import { TestBed } from '@angular/core/testing';

import { UserIngresosService } from './serv_usuario_ingresos';

describe('UserIngresosService', () => {
  let service: UserIngresosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserIngresosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

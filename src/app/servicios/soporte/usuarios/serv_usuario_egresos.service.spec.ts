import { TestBed } from '@angular/core/testing';

import { UserEgresosService } from './serv_usuario_egresos';

describe('UserEgresosService', () => {
  let service: UserEgresosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserEgresosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

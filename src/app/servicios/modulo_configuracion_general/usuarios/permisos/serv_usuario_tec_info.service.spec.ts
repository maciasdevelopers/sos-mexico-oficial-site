import { TestBed } from '@angular/core/testing';

import { UserTecInfoService } from './serv_usuario_tec_info';

describe('UserTecInfoService', () => {
  let service: UserTecInfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserTecInfoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

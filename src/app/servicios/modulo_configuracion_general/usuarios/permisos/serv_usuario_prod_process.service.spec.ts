import { TestBed } from '@angular/core/testing';

import { UserProdProcessService } from './serv_usuario_prod_process';

describe('UserProdProcessService', () => {
  let service: UserProdProcessService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserProdProcessService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

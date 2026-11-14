import { TestBed } from '@angular/core/testing';

import { UserInventariosService } from './serv_usuario_inventarios';

describe('UserInventariosService', () => {
  let service: UserInventariosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserInventariosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

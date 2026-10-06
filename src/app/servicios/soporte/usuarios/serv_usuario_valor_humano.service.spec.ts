import { TestBed } from '@angular/core/testing';

import { UserVHumanoService } from './serv_usuario_valor_humano';

describe('UserVHumanoService', () => {
  let service: UserVHumanoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserVHumanoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

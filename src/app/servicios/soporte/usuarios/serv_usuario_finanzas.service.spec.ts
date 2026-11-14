import { TestBed } from '@angular/core/testing';

import { UserFinanzasService } from './serv_usuario_finanzas';

describe('UserFinanzasService', () => {
  let service: UserFinanzasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserFinanzasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { UservHumanoService } from './serv_usuario_valor_humano';

describe('UservHumanoService', () => {
  let service: UservHumanoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UservHumanoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

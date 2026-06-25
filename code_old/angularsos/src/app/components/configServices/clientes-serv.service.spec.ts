import { TestBed } from '@angular/core/testing';

import { ClientesServService } from './clientes-serv.service';

describe('ClientesServService', () => {
  let service: ClientesServService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClientesServService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

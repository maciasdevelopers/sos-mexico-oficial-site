import { TestBed } from '@angular/core/testing';

import { InventariosGuard } from './inventarios-guard';

describe('InventariosGuard', () => {
  let service: InventariosGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InventariosGuard);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

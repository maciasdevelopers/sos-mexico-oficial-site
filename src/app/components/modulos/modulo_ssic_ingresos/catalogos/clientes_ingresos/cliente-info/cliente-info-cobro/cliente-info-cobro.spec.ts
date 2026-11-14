import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteInfoCobro } from './cliente-info-cobro';

describe('ClienteInfoCobro', () => {
  let component: ClienteInfoCobro;
  let fixture: ComponentFixture<ClienteInfoCobro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClienteInfoCobro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteInfoCobro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

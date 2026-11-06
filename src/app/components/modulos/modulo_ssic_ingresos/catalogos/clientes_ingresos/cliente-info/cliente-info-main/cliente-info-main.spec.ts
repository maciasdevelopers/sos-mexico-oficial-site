import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientesInfo } from './cliente-info-main';

describe('ClientesInfo', () => {
  let component: ClientesInfo;
  let fixture: ComponentFixture<ClientesInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientesInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientesInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

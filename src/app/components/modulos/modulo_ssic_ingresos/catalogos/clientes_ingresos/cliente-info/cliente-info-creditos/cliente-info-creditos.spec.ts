import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteInfoCreditos } from './cliente-info-creditos';

describe('ClienteInfoCreditos', () => {
  let component: ClienteInfoCreditos;
  let fixture: ComponentFixture<ClienteInfoCreditos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClienteInfoCreditos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteInfoCreditos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

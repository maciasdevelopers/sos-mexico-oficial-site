import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteInfoContactos } from './cliente-info-contactos';

describe('ClienteInfoContactos', () => {
  let component: ClienteInfoContactos;
  let fixture: ComponentFixture<ClienteInfoContactos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClienteInfoContactos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteInfoContactos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

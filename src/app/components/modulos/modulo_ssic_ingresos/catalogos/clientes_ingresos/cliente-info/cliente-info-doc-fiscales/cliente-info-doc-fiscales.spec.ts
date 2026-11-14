import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteInfoDocFiscales } from './cliente-info-doc-fiscales';

describe('ClienteInfoDocFiscales', () => {
  let component: ClienteInfoDocFiscales;
  let fixture: ComponentFixture<ClienteInfoDocFiscales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClienteInfoDocFiscales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteInfoDocFiscales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

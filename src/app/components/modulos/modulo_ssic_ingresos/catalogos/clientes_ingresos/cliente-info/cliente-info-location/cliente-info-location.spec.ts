import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteInfoLocation } from './cliente-info-location';

describe('ClienteInfoLocation', () => {
  let component: ClienteInfoLocation;
  let fixture: ComponentFixture<ClienteInfoLocation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClienteInfoLocation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteInfoLocation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

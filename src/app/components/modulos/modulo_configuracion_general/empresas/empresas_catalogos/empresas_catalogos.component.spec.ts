import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigGralEmpresasComponent } from './empresas_catalogos.component';

describe('ConfigGralEmpresasComponent', () => {
  let component: ConfigGralEmpresasComponent;
  let fixture: ComponentFixture<ConfigGralEmpresasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigGralEmpresasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfigGralEmpresasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

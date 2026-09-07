import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigGralUsuariosComponent } from './catalogo-usuarios';

describe('ConfigGralUsuariosComponent', () => {
  let component: ConfigGralUsuariosComponent;
  let fixture: ComponentFixture<ConfigGralUsuariosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigGralUsuariosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfigGralUsuariosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

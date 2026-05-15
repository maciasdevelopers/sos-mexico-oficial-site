import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeciPerfilesUsuariosComponent } from './teci-perfiles-usuarios.component';

describe('TeciPerfilesUsuariosComponent', () => {
  let component: TeciPerfilesUsuariosComponent;
  let fixture: ComponentFixture<TeciPerfilesUsuariosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TeciPerfilesUsuariosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeciPerfilesUsuariosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

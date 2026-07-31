import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotaRemisionRegistro } from './nota-remision-registro';

describe('NotaRemisionRegistro', () => {
  let component: NotaRemisionRegistro;
  let fixture: ComponentFixture<NotaRemisionRegistro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotaRemisionRegistro]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotaRemisionRegistro);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

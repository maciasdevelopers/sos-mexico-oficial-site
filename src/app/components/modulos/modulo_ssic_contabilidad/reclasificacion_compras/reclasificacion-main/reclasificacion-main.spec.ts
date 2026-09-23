import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReclasificacionMain } from './reclasificacion-main';

describe('ReclasificacionMain', () => {
  let component: ReclasificacionMain;
  let fixture: ComponentFixture<ReclasificacionMain>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReclasificacionMain]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReclasificacionMain);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

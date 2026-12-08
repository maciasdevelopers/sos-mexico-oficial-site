import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImpSobreNomiInfo } from './imp-sobre-nomi-info';

describe('ImpSobreNomiInfo', () => {
  let component: ImpSobreNomiInfo;
  let fixture: ComponentFixture<ImpSobreNomiInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImpSobreNomiInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImpSobreNomiInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

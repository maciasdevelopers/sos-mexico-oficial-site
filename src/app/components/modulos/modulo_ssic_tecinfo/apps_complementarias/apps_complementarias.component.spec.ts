import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppsComplementariasComponent } from './apps_complementarias.component';

describe('AppsComplementariasComponent', () => {
  let component: AppsComplementariasComponent;
  let fixture: ComponentFixture<AppsComplementariasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppsComplementariasComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppsComplementariasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

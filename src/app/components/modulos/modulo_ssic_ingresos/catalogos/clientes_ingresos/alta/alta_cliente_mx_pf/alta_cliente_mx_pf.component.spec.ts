import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClienteMxPFComponent } from './alta_cliente_mx_pf.component';

describe('AltaClienteMxPFComponent', () => {
  let component: AltaClienteMxPFComponent;
  let fixture: ComponentFixture<AltaClienteMxPFComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClienteMxPFComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClienteMxPFComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClienteExtPFComponent } from './alta_cliente_ext_pf.component';

describe('AltaClienteExtPFComponent', () => {
  let component: AltaClienteExtPFComponent;
  let fixture: ComponentFixture<AltaClienteExtPFComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClienteExtPFComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClienteExtPFComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

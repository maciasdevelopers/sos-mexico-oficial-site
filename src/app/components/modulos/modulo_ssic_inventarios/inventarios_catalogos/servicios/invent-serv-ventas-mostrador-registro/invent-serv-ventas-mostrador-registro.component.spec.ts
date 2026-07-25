import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServVentasMostradorRegistroComponent } from './invent-serv-ventas-mostrador-registro.component';

describe('InventServVentasMostradorRegistroComponent', () => {
  let component: InventServVentasMostradorRegistroComponent;
  let fixture: ComponentFixture<InventServVentasMostradorRegistroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InventServVentasMostradorRegistroComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InventServVentasMostradorRegistroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

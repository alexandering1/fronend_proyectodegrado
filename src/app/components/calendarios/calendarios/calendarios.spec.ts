import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Calendarios } from './calendarios';

describe('Calendarios', () => {
  let component: Calendarios;
  let fixture: ComponentFixture<Calendarios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Calendarios]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Calendarios);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

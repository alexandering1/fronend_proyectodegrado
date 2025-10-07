import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PeriodoDialogComponent } from './periodo-dialog';

describe('PeriodoDialog', () => {
  let component: PeriodoDialogComponent;
  let fixture: ComponentFixture<PeriodoDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeriodoDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeriodoDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PasswordResetDiagnosis } from './password-reset-diagnosis';

describe('PasswordResetDiagnosis', () => {
  let component: PasswordResetDiagnosis;
  let fixture: ComponentFixture<PasswordResetDiagnosis>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasswordResetDiagnosis]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PasswordResetDiagnosis);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

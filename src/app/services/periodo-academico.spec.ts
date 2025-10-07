import { TestBed } from '@angular/core/testing';

import { PeriodoAcademico } from './periodo-academico';

describe('PeriodoAcademico', () => {
  let service: PeriodoAcademico;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PeriodoAcademico);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

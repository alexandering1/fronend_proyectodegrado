// src/app/components/periodos-academicos/periodo-dialog/periodo-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { PeriodoAcademicoResponse } from '../../../models/periodo-academico.model';

interface DialogData {
  modo: 'crear' | 'editar';
  periodo?: PeriodoAcademicoResponse;
}

@Component({
  selector: 'app-periodo-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSlideToggleModule
  ],
  templateUrl: './periodo-dialog.html',
  styleUrls: ['./periodo-dialog.scss']
})
export class PeriodoDialogComponent implements OnInit {
  periodoForm: FormGroup;
  modoEdicion: boolean;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<PeriodoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.modoEdicion = data.modo === 'editar';
    this.periodoForm = this.crearFormulario();
  }

  ngOnInit(): void {
    if (this.modoEdicion && this.data.periodo) {
      this.cargarDatosPeriodo(this.data.periodo);
    }
  }

  crearFormulario(): FormGroup {
    return this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(255)]],
      descripcion: [''],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
      activo: [true]
    }, {
      validators: this.validadorFechas
    });
  }

  validadorFechas(group: FormGroup): { [key: string]: boolean } | null {
    const fechaInicio = group.get('fechaInicio')?.value;
    const fechaFin = group.get('fechaFin')?.value;

    if (fechaInicio && fechaFin && new Date(fechaInicio) > new Date(fechaFin)) {
      return { fechasInvalidas: true };
    }
    return null;
  }

  cargarDatosPeriodo(periodo: PeriodoAcademicoResponse): void {
    this.periodoForm.patchValue({
      nombre: periodo.nombre,
      descripcion: periodo.descripcion || '',
      fechaInicio: new Date(periodo.fechaInicio),
      fechaFin: new Date(periodo.fechaFin),
      activo: periodo.activo
    });
  }

  onSubmit(): void {
    if (this.periodoForm.valid) {
      const formValue = this.periodoForm.value;
      const resultado = {
        nombre: formValue.nombre,
        descripcion: formValue.descripcion || null,
        fechaInicio: this.formatearFecha(formValue.fechaInicio),
        fechaFin: this.formatearFecha(formValue.fechaFin),
        activo: formValue.activo
      };
      this.dialogRef.close(resultado);
    }
  }

  formatearFecha(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  get tituloDialog(): string {
    return this.modoEdicion ? 'Editar Período Académico' : 'Crear Período Académico';
  }

  get iconoDialog(): string {
    return this.modoEdicion ? 'edit' : 'add_circle';
  }
}

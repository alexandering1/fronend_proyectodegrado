// src/app/features/calendarios/calendario-dialog/calendario-dialog.component.ts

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
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CalendarioResponse } from '../../../models/calendario.model';
import { PeriodoAcademicoResponse } from '../../../models/periodo-academico.model';

interface DialogData {
  modo: 'crear' | 'editar';
  calendario?: CalendarioResponse;
  periodos: PeriodoAcademicoResponse[];
}

@Component({
  selector: 'app-calendario-dialog',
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
    MatSelectModule,
    MatSlideToggleModule
  ],
  templateUrl: './calendario-dialog.html',
  styleUrls: ['./calendario-dialog.scss']
})
export class CalendarioDialogComponent implements OnInit {
  calendarioForm: FormGroup;
  modoEdicion: boolean;
  periodos: PeriodoAcademicoResponse[];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CalendarioDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.modoEdicion = data.modo === 'editar';
    this.periodos = data.periodos;
    this.calendarioForm = this.crearFormulario();
  }

  ngOnInit(): void {
    if (this.modoEdicion && this.data.calendario) {
      this.cargarDatosCalendario(this.data.calendario);
    }

    // Escuchar cambios en el período para actualizar límites de fechas
    this.calendarioForm.get('periodoAcademicoId')?.valueChanges.subscribe(periodoId => {
      this.actualizarLimitesFechas(periodoId);
    });
  }

  crearFormulario(): FormGroup {
    return this.fb.group({
      periodoAcademicoId: ['', Validators.required],
      nombreActividad: ['', [Validators.required, Validators.maxLength(255)]],
      descripcion: [''],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
      responsable: ['', Validators.maxLength(255)],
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

  actualizarLimitesFechas(periodoId: number): void {
    const periodo = this.periodos.find(p => p.id === periodoId);
    if (periodo) {
      // Aquí podrías agregar lógica adicional para limitar las fechas
      console.log('Período seleccionado:', periodo.nombre);
      console.log('Rango permitido:', periodo.fechaInicio, '-', periodo.fechaFin);
    }
  }

  cargarDatosCalendario(calendario: CalendarioResponse): void {
    this.calendarioForm.patchValue({
      periodoAcademicoId: calendario.periodoAcademicoId,
      nombreActividad: calendario.nombreActividad,
      descripcion: calendario.descripcion || '',
      fechaInicio: new Date(calendario.fechaInicio),
      fechaFin: new Date(calendario.fechaFin),
      responsable: calendario.responsable || '',
      activo: calendario.activo
    });
  }

  onSubmit(): void {
    if (this.calendarioForm.valid) {
      const formValue = this.calendarioForm.value;

      // Validar que las fechas estén dentro del período
      const periodoId = formValue.periodoAcademicoId;
      const periodo = this.periodos.find(p => p.id === periodoId);

      if (periodo) {
        const fechaInicio = new Date(formValue.fechaInicio);
        const fechaFin = new Date(formValue.fechaFin);
        const periodoInicio = new Date(periodo.fechaInicio);
        const periodoFin = new Date(periodo.fechaFin);

        if (fechaInicio < periodoInicio || fechaFin > periodoFin) {
          alert(`Las fechas deben estar dentro del período académico (${periodo.fechaInicio} - ${periodo.fechaFin})`);
          return;
        }
      }

      const resultado = {
        periodoAcademicoId: formValue.periodoAcademicoId,
        nombreActividad: formValue.nombreActividad,
        descripcion: formValue.descripcion || null,
        fechaInicio: this.formatearFecha(formValue.fechaInicio),
        fechaFin: this.formatearFecha(formValue.fechaFin),
        responsable: formValue.responsable || null,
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
    return this.modoEdicion ? 'Editar Actividad del Calendario' : 'Crear Actividad del Calendario';
  }

  get iconoDialog(): string {
    return this.modoEdicion ? 'edit' : 'add_circle';
  }

  getPeriodoSeleccionado(): PeriodoAcademicoResponse | undefined {
    const periodoId = this.calendarioForm.get('periodoAcademicoId')?.value;
    return this.periodos.find(p => p.id === periodoId);
  }
}

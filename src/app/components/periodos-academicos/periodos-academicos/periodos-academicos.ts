// src/app/components/periodos-academicos/periodos-academicos.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PeriodoAcademicoService } from '../../../services/periodo-academico';
import { PeriodoAcademicoResponse, PeriodoAcademicoRequest } from '../../../models/periodo-academico.model';
import { PeriodoDialogComponent } from './../periodo-dialog/periodo-dialog';
import { FilterPipe } from '../../../pipes/filter-pipe';

@Component({
  selector: 'app-periodos-academicos',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSlideToggleModule,
    MatChipsModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    FilterPipe
],
  templateUrl: './periodos-academicos.html',
  styleUrls: ['./periodos-academicos.scss']
})
export class PeriodosAcademicosComponent implements OnInit {
  periodos: PeriodoAcademicoResponse[] = [];
  displayedColumns: string[] = ['nombre', 'fechaInicio', 'fechaFin', 'activo', 'totalCalendarios', 'acciones'];
  loading = false;
  mostrarSoloActivos = false;

  constructor(
    private periodoService: PeriodoAcademicoService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cargarPeriodos();
  }

  cargarPeriodos(): void {
    this.loading = true;
    const observable = this.mostrarSoloActivos
      ? this.periodoService.obtenerPeriodosActivos()
      : this.periodoService.obtenerTodosPeriodos();

    observable.subscribe({
      next: (data) => {
        this.periodos = data;
        this.loading = false;
      },
      error: (error) => {
        this.mostrarMensaje('Error al cargar períodos: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  toggleFiltroActivos(): void {
    this.mostrarSoloActivos = !this.mostrarSoloActivos;
    this.cargarPeriodos();
  }

  abrirDialogoCrear(): void {
    const dialogRef = this.dialog.open(PeriodoDialogComponent, {
      width: '600px',
      data: { modo: 'crear' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.crearPeriodo(result);
      }
    });
  }

  abrirDialogoEditar(periodo: PeriodoAcademicoResponse): void {
    const dialogRef = this.dialog.open(PeriodoDialogComponent, {
      width: '600px',
      data: { modo: 'editar', periodo }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.actualizarPeriodo(periodo.id, result);
      }
    });
  }

  crearPeriodo(data: PeriodoAcademicoRequest): void {
    this.loading = true;
    this.periodoService.crearPeriodo(data).subscribe({
      next: () => {
        this.mostrarMensaje('Período académico creado exitosamente', 'success');
        this.cargarPeriodos();
      },
      error: (error) => {
        this.mostrarMensaje('Error al crear período: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  actualizarPeriodo(id: number, data: PeriodoAcademicoRequest): void {
    this.loading = true;
    this.periodoService.actualizarPeriodo(id, data).subscribe({
      next: () => {
        this.mostrarMensaje('Período académico actualizado exitosamente', 'success');
        this.cargarPeriodos();
      },
      error: (error) => {
        this.mostrarMensaje('Error al actualizar período: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  inactivarPeriodo(periodo: PeriodoAcademicoResponse): void {
    if (confirm(`¿Está seguro de inactivar el período "${periodo.nombre}"?`)) {
      this.loading = true;
      this.periodoService.inactivarPeriodo(periodo.id).subscribe({
        next: () => {
          this.mostrarMensaje('Período académico inactivado exitosamente', 'success');
          this.cargarPeriodos();
        },
        error: (error) => {
          this.mostrarMensaje('Error al inactivar período: ' + error.message, 'error');
          this.loading = false;
        }
      });
    }
  }

  mostrarMensaje(mensaje: string, tipo: 'success' | 'error'): void {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: tipo === 'success' ? ['snackbar-success'] : ['snackbar-error']
    });
  }

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}

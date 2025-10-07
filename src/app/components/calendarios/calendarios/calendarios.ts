// src/app/features/calendarios/calendarios.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';

import { CalendarioService } from '../../../services/calendario';
import { PeriodoAcademicoService } from '../../../services/periodo-academico';
import { CalendarioResponse, CalendarioRequest } from '../../../models/calendario.model';
import { PeriodoAcademicoResponse } from '../../../models/periodo-academico.model';
import { CalendarioDialogComponent } from '../calendario-dialog/calendario-dialog';
import { FilterPipe } from '../../../pipes/filter-pipe';

@Component({
  selector: 'app-calendarios',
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
    MatSelectModule,
    MatChipsModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatBadgeModule,
    FilterPipe
  ],
  templateUrl: './calendarios.html',
  styleUrls: ['./calendarios.scss']
})
export class CalendariosComponent implements OnInit {
  calendarios: CalendarioResponse[] = [];
  periodos: PeriodoAcademicoResponse[] = [];
  displayedColumns: string[] = ['nombreActividad', 'periodo', 'fechaInicio', 'fechaFin', 'responsable', 'estado', 'acciones'];
  loading = false;
  periodoSeleccionado = new FormControl<number | null>(null);

  constructor(
    private calendarioService: CalendarioService,
    private periodoService: PeriodoAcademicoService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cargarPeriodos();
    this.cargarCalendarios();

    // Escuchar cambios en el período seleccionado
    this.periodoSeleccionado.valueChanges.subscribe(periodoId => {
      if (periodoId) {
        this.cargarCalendariosPorPeriodo(periodoId);
      } else {
        this.cargarCalendarios();
      }
    });
  }

  cargarPeriodos(): void {
    this.periodoService.obtenerPeriodosActivos().subscribe({
      next: (data) => {
        this.periodos = data;
      },
      error: (error) => {
        this.mostrarMensaje('Error al cargar períodos: ' + error.message, 'error');
      }
    });
  }

  cargarCalendarios(): void {
    this.loading = true;
    this.calendarioService.obtenerTodosCalendarios().subscribe({
      next: (data) => {
        this.calendarios = data;
        this.loading = false;
      },
      error: (error) => {
        this.mostrarMensaje('Error al cargar calendarios: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  cargarCalendariosPorPeriodo(periodoId: number): void {
    this.loading = true;
    this.calendarioService.obtenerCalendariosPorPeriodo(periodoId).subscribe({
      next: (data) => {
        this.calendarios = data;
        this.loading = false;
      },
      error: (error) => {
        this.mostrarMensaje('Error al cargar calendarios: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  abrirDialogoCrear(): void {
    const dialogRef = this.dialog.open(CalendarioDialogComponent, {
      width: '700px',
      data: { modo: 'crear', periodos: this.periodos }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.crearCalendario(result);
      }
    });
  }

  abrirDialogoEditar(calendario: CalendarioResponse): void {
    const dialogRef = this.dialog.open(CalendarioDialogComponent, {
      width: '700px',
      data: { modo: 'editar', calendario, periodos: this.periodos }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.actualizarCalendario(calendario.id, result);
      }
    });
  }

  crearCalendario(data: CalendarioRequest): void {
    this.loading = true;
    this.calendarioService.crearCalendario(data).subscribe({
      next: () => {
        this.mostrarMensaje('Calendario creado exitosamente', 'success');
        if (this.periodoSeleccionado.value) {
          this.cargarCalendariosPorPeriodo(this.periodoSeleccionado.value);
        } else {
          this.cargarCalendarios();
        }
      },
      error: (error) => {
        this.mostrarMensaje('Error al crear calendario: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  actualizarCalendario(id: number, data: CalendarioRequest): void {
    this.loading = true;
    this.calendarioService.actualizarCalendario(id, data).subscribe({
      next: () => {
        this.mostrarMensaje('Calendario actualizado exitosamente', 'success');
        if (this.periodoSeleccionado.value) {
          this.cargarCalendariosPorPeriodo(this.periodoSeleccionado.value);
        } else {
          this.cargarCalendarios();
        }
      },
      error: (error) => {
        this.mostrarMensaje('Error al actualizar calendario: ' + error.message, 'error');
        this.loading = false;
      }
    });
  }

  inactivarCalendario(calendario: CalendarioResponse): void {
    if (confirm(`¿Está seguro de inactivar la actividad "${calendario.nombreActividad}"?`)) {
      this.loading = true;
      this.calendarioService.inactivarCalendario(calendario.id).subscribe({
        next: () => {
          this.mostrarMensaje('Calendario inactivado exitosamente', 'success');
          if (this.periodoSeleccionado.value) {
            this.cargarCalendariosPorPeriodo(this.periodoSeleccionado.value);
          } else {
            this.cargarCalendarios();
          }
        },
        error: (error) => {
          this.mostrarMensaje('Error al inactivar calendario: ' + error.message, 'error');
          this.loading = false;
        }
      });
    }
  }

  limpiarFiltro(): void {
    this.periodoSeleccionado.setValue(null);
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

  getEstadoActividad(calendario: CalendarioResponse): 'proxima' | 'en-curso' | 'finalizada' {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const inicio = new Date(calendario.fechaInicio);
    const fin = new Date(calendario.fechaFin);

    if (hoy < inicio) {
      return 'proxima';
    } else if (hoy >= inicio && hoy <= fin) {
      return 'en-curso';
    } else {
      return 'finalizada';
    }
  }

  getEstadoClass(calendario: CalendarioResponse): string {
    const estado = this.getEstadoActividad(calendario);
    return `estado-${estado}`;
  }

  getEstadoTexto(calendario: CalendarioResponse): string {
    const estado = this.getEstadoActividad(calendario);
    switch(estado) {
      case 'proxima': return 'Próxima';
      case 'en-curso': return 'En Curso';
      case 'finalizada': return 'Finalizada';
      default: return 'Desconocido';
    }
  }

  getDiasRestantes(calendario: CalendarioResponse): number {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const inicio = new Date(calendario.fechaInicio);

    if (hoy < inicio) {
      const diff = inicio.getTime() - hoy.getTime();
      return Math.ceil(diff / (1000 * 3600 * 24));
    }
    return 0;
  }


  getActividadesProximas(): number {
  return this.calendarios.filter(c => this.getEstadoActividad(c) === 'proxima').length;
}

getActividadesEnCurso(): number {
  return this.calendarios.filter(c => this.getEstadoActividad(c) === 'en-curso').length;
}

getActividadesFinalizadas(): number {
  return this.calendarios.filter(c => this.getEstadoActividad(c) === 'finalizada').length;
}
}

// src/app/models/periodo-academico.model.ts

export interface PeriodoAcademico {
  id?: number;
  nombre: string;
  descripcion?: string;
  fechaInicio: string; // formato: 'YYYY-MM-DD'
  fechaFin: string; // formato: 'YYYY-MM-DD'
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
  totalCalendarios?: number;
}

export interface PeriodoAcademicoRequest {
  nombre: string;
  descripcion?: string;
  fechaInicio: string;
  fechaFin: string;
  activo?: boolean;
}

export interface PeriodoAcademicoResponse {
  id: number;
  nombre: string;
  descripcion?: string;
  fechaInicio: string;
  fechaFin: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  totalCalendarios: number;
}
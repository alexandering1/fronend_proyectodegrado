// src/app/shared/models/calendario.model.ts

export interface Calendario {
  id?: number;
  nombreActividad: string;
  descripcion?: string;
  fechaInicio: string; // formato: 'YYYY-MM-DD'
  fechaFin: string; // formato: 'YYYY-MM-DD'
  responsable?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
  periodoAcademicoId: number;
  periodoAcademicoNombre?: string;
}

export interface CalendarioRequest {
  periodoAcademicoId: number;
  nombreActividad: string;
  descripcion?: string;
  fechaInicio: string;
  fechaFin: string;
  responsable?: string;
  activo?: boolean;
}

export interface CalendarioResponse {
  id: number;
  nombreActividad: string;
  descripcion?: string;
  fechaInicio: string;
  fechaFin: string;
  responsable?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  periodoAcademicoId: number;
  periodoAcademicoNombre: string;
}

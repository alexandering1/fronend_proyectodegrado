// src/app/models/user.model.ts
export enum TipoUsuarioEnum {
  ESTUDIANTE = 'estudiante',
  DOCENTE = 'docente',
  COORDINADOR = 'coordinador',
  ADMINISTRADOR = 'administrador'
}

export interface User {
  id?: number;
  codigoInstitucional: string;
  nombres: string;
  apellidos?: string;
  email: string;
  password?: string; // Solo para creación, no se devuelve normalmente
  tipoUsuario?: TipoUsuarioEnum;
  telefono?: string;
  foto?: string;
  fechaRegistro?: string;
  activo?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  codigoInstitucional: string;
  nombres: string;
  apellidos?: string;
  email: string;
  password: string;
  tipoUsuario?: TipoUsuarioEnum;
  telefono?: string;
  foto?: string;
}

export interface AuthResponse {
  token: string;
  tipo: string;
  user?: User;
  message?: string;
}

export interface ChangeRoleRequest {
  userId: number;
  newRole: TipoUsuarioEnum;
}

export interface ApiError {
  error: string;
  message?: string;
  status?: number;
}

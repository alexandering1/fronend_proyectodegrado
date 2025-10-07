// dashboard.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { AuthService } from '../../../core/services/auth';
import { User, TipoUsuarioEnum } from '../../../models/user.model';
import { PeriodosAcademicosComponent } from '../../../components/periodos-academicos/periodos-academicos/periodos-academicos';
import { CalendariosComponent } from '../../../components/calendarios/calendarios/calendarios';
// Interfaces específicas para SISTEGRA-UP
interface ProjectStats {
  totalProyectos: number;
  enDesarrollo: number;
  finalizados: number;
  porRevisar: number;
}

interface StudentStats {
  proyectoActual: boolean;
  progreso: number;
  entregas: number;
  retroalimentacionesPendientes: number;
}

interface TeacherStats {
  proyectosDirigidos: number;
  entregasPendientes: number;
  estudiantesAsignados: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatMenuModule,
    MatChipsModule,
    MatBadgeModule,
    MatTooltipModule,
    MatListModule,
    PeriodosAcademicosComponent,
    CalendariosComponent

  ],
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  currentUser: User | null = null;
  TipoUsuarioEnum = TipoUsuarioEnum;
  sidebarCollapsed = false;
  activeSection = 'dashboard';

  // Estadísticas específicas de SISTEGRA-UP
  projectStats: ProjectStats = {
    totalProyectos: 45,
    enDesarrollo: 32,
    finalizados: 13,
    porRevisar: 8
  };

  studentStats: StudentStats = {
    proyectoActual: true,
    progreso: 65,
    entregas: 3,
    retroalimentacionesPendientes: 1
  };

  teacherStats: TeacherStats = {
    proyectosDirigidos: 3,
    entregasPendientes: 5,
    estudiantesAsignados: 3
  };

  // Mapeo de secciones específicas para SISTEGRA-UP
  private sectionTitles: { [key: string]: { title: string; subtitle: string; description: string } } = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Vista general del sistema de trabajos de grado',
      description: 'información general'
    },


     'historial-accesos': {
    title: 'Historial de Accesos',
    subtitle: 'Registro completo de actividades del sistema',
    description: 'el historial de accesos y actividades'
     },

    // Secciones para Estudiantes
    'mi-proyecto': {
      title: 'Mi Proyecto de Grado',
      subtitle: 'Estado actual y detalles de tu trabajo de grado',
      description: 'tu proyecto de grado actual'
    },
    'postular-proyecto': {
      title: 'Postular a Proyecto',
      subtitle: 'Explora y postúlate a las alternativas de grado disponibles',
      description: 'las postulaciones a proyectos de grado'
    },
    'entregas': {
      title: 'Gestión de Entregas',
      subtitle: 'Sube y gestiona las entregas de tu proyecto',
      description: 'las entregas de tu proyecto'
    },
    'retroalimentacion': {
      title: 'Retroalimentación',
      subtitle: 'Revisa los comentarios de tu director',
      description: 'la retroalimentación de tu director'
    },

    // Secciones para Docentes (Directores)
    'mis-proyectos-dirigidos': {
      title: 'Proyectos Dirigidos',
      subtitle: 'Proyectos de grado bajo tu dirección',
      description: 'los proyectos que diriges'
    },
    'revisar-entregas': {
      title: 'Revisar Entregas',
      subtitle: 'Evalúa las entregas de tus estudiantes',
      description: 'las entregas de estudiantes'
    },
    'seguimiento': {
      title: 'Seguimiento de Proyectos',
      subtitle: 'Monitor el progreso de los trabajos de grado',
      description: 'el seguimiento de proyectos'
    },

    // Secciones para Coordinadores
    'gestionar-alternativas': {
      title: 'Gestionar Alternativas de Grado',
      subtitle: 'Administra las opciones disponibles (monografía, pasantía, etc.)',
      description: 'las alternativas de grado'
    },
    'asignar-directores': {
      title: 'Asignación de Directores',
      subtitle: 'Asigna directores a los proyectos de estudiantes',
      description: 'la asignación de directores'
    },
    'reportes-coordinacion': {
      title: 'Reportes de Coordinación',
      subtitle: 'Reportes y estadísticas del programa',
      description: 'los reportes del programa'
    },
    'cronograma': {
      title: 'Cronograma Académico',
      subtitle: 'Gestiona fechas importantes del proceso',
      description: 'el cronograma académico'
    },

    // Secciones para Administradores
    'configurar-proceso': {
      title: 'Configurar Proceso',
      subtitle: 'Configuración del proceso de trabajos de grado',
      description: 'la configuración del proceso'
    },
    'estadisticas-generales': {
      title: 'Estadísticas Generales',
      subtitle: 'Métricas y estadísticas del sistema completo',
      description: 'las estadísticas generales'
    }





  };

  ngOnInit() {
    // Cargar datos del usuario actual
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.loadUserSpecificData();
    });

    // Recuperar estado del sidebar
    const savedSidebarState = localStorage.getItem('sidebarCollapsed');
    if (savedSidebarState !== null) {
      this.sidebarCollapsed = JSON.parse(savedSidebarState);
    }

    // Cargar estadísticas específicas según el rol
    this.loadRoleSpecificStats();
  }

  private loadUserSpecificData(): void {
    // Aquí cargarías datos específicos del usuario desde el backend
    if (this.currentUser?.tipoUsuario === TipoUsuarioEnum.ESTUDIANTE) {
      this.loadStudentStats();
    } else if (this.isTeacherOrAbove()) {
      this.loadTeacherStats();
    }
  }

  private loadStudentStats(): void {
    // TODO: Implementar llamada al backend para estadísticas de estudiante
    // this.projectService.getStudentStats(this.currentUser.id).subscribe(stats => {
    //   this.studentStats = stats;
    // });
  }

  private loadTeacherStats(): void {
    // TODO: Implementar llamada al backend para estadísticas de docente
    // this.projectService.getTeacherStats(this.currentUser.id).subscribe(stats => {
    //   this.teacherStats = stats;
    // });
  }

  private loadRoleSpecificStats(): void {
    // TODO: Cargar estadísticas generales según el rol del usuario
    // this.projectService.getProjectStats().subscribe(stats => {
    //   this.projectStats = stats;
    // });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
    localStorage.setItem('sidebarCollapsed', JSON.stringify(this.sidebarCollapsed));
  }

  setActiveSection(section: string): void {
    this.activeSection = section;
    if (window.innerWidth <= 768) {
      this.sidebarCollapsed = true;
    }
  }

  getBreadcrumbText(): string {
    const section = this.sectionTitles[this.activeSection];
    return section ? section.title : 'Dashboard';
  }

  getSectionTitle(): string {
    const section = this.sectionTitles[this.activeSection];
    return section ? section.title : 'Sección';
  }

  getSectionSubtitle(): string {
    const section = this.sectionTitles[this.activeSection];
    return section ? section.subtitle : 'Descripción de la sección';
  }

  getSectionDescription(): string {
    const section = this.sectionTitles[this.activeSection];
    return section ? section.description : 'esta funcionalidad';
  }

  getRoleDisplayName(role?: TipoUsuarioEnum): string {
    switch (role) {
      case TipoUsuarioEnum.ESTUDIANTE:
        return 'Estudiante';
      case TipoUsuarioEnum.DOCENTE:
        return 'Director'; // En SISTEGRA-UP los docentes son directores de proyecto
      case TipoUsuarioEnum.COORDINADOR:
        return 'Coordinador';
      case TipoUsuarioEnum.ADMINISTRADOR:
        return 'Administrador';
      default:
        return 'Usuario';
    }
  }

  getRoleClass(role?: TipoUsuarioEnum): string {
    switch (role) {
      case TipoUsuarioEnum.ESTUDIANTE:
        return 'role-estudiante';
      case TipoUsuarioEnum.DOCENTE:
        return 'role-docente';
      case TipoUsuarioEnum.COORDINADOR:
        return 'role-coordinador';
      case TipoUsuarioEnum.ADMINISTRADOR:
        return 'role-administrador';
      default:
        return '';
    }
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  isCoordinatorOrAbove(): boolean {
    return this.authService.isCoordinatorOrAbove();
  }

  isTeacherOrAbove(): boolean {
    return this.authService.isTeacherOrAbove();
  }

  goToAdminPanel(): void {
    this.router.navigate(['/admin']);
  }

  viewProfile(): void {
    this.setActiveSection('perfil');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }




  // Métodos específicos para SISTEGRA-UP

  /**
   * Obtiene el progreso del estudiante en formato de porcentaje
   */
  getStudentProgress(): string {
    return `${this.studentStats.progreso}%`;
  }

  /**
   * Verifica si el usuario puede postularse a un nuevo proyecto
   */
  canApplyToProject(): boolean {
    return this.currentUser?.tipoUsuario === TipoUsuarioEnum.ESTUDIANTE &&
           !this.studentStats.proyectoActual;
  }

  /**
   * Verifica si un docente puede aceptar más proyectos (máximo 3 según el documento)
   */
  canAcceptMoreProjects(): boolean {
    return this.isTeacherOrAbove() && this.teacherStats.proyectosDirigidos < 3;
  }

  /**
   * Obtiene el color del indicador de progreso
   */
  getProgressColor(): string {
    if (this.studentStats.progreso >= 80) return 'primary';
    if (this.studentStats.progreso >= 50) return 'accent';
    return 'warn';
  }

  /**
   * Formatea las fechas para mostrar en el sistema
   */
  formatDate(date: string): string {
    const dateObj = new Date(date);
    return dateObj.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  /**
   * Obtiene el estado actual del proyecto del estudiante
   */
  getProjectStatusText(): string {
    if (!this.studentStats.proyectoActual) return 'Sin proyecto activo';

    if (this.studentStats.progreso === 100) return 'Proyecto finalizado';
    if (this.studentStats.progreso >= 80) return 'En evaluación final';
    if (this.studentStats.progreso >= 60) return 'Desarrollo avanzado';
    if (this.studentStats.progreso >= 30) return 'En desarrollo';
    return 'Iniciando proyecto';
  }

  /**
   * Verifica si hay notificaciones pendientes
   */
  hasNotifications(): boolean {
    if (this.currentUser?.tipoUsuario === TipoUsuarioEnum.ESTUDIANTE) {
      return this.studentStats.retroalimentacionesPendientes > 0;
    }
    if (this.isTeacherOrAbove()) {
      return this.teacherStats.entregasPendientes > 0;
    }
    return false;
  }

  /**
   * Obtiene el número de notificaciones pendientes
   */
  getNotificationCount(): number {
    if (this.currentUser?.tipoUsuario === TipoUsuarioEnum.ESTUDIANTE) {
      return this.studentStats.retroalimentacionesPendientes;
    }
    if (this.isTeacherOrAbove()) {
      return this.teacherStats.entregasPendientes;
    }
    return 0;
  }
}

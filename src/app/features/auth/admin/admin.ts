// admin.component.ts - Actualización
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth';
import { UserService } from '../../../core/services/user';
import { RegisterRequest, TipoUsuarioEnum, ChangeRoleRequest, User } from '../../../models/user.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  templateUrl: './admin.html',
  styleUrls: ['./admin.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatCardModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatToolbarModule,
    MatChipsModule,
    MatListModule,
    MatTooltipModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatMenuModule,
    MatDialogModule
  ],
})
export class AdminComponent implements OnInit {
openCreatePeriodDialog() {
throw new Error('Method not implemented.');
}
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);

  currentUser: User | null = null;
  createUserForm!: FormGroup;
  changeRoleForm!: FormGroup;
  isCreatingUser = false;
  isChangingRole = false;
  hidePassword = true;
  activeTab = 0;

  // Para la lista de usuarios
  users: User[] = [];
  filteredUsers: User[] = [];
  isLoadingUsers = false;
  searchForm!: FormGroup;
  displayedColumns: string[] = ['id', 'codigoInstitucional', 'nombres', 'email', 'tipoUsuario', 'activo', 'actions'];

  TipoUsuarioEnum = TipoUsuarioEnum;

  // Estadísticas
  userStats = {
    estudiantes: 0,
    docentes: 0,
    coordinadores: 0,
    administradores: 0
  };
anteproyectoStats: any;
proyectoStats: any;
systemStats: any;

  constructor() {
    this.initializeForms();
  }

  ngOnInit() {
    // Obtener usuario actual
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Cargar datos
    this.loadUsers();
    this.loadUserStats();
  }

  private initializeForms(): void {
    this.createUserForm = this.fb.group({
      codigoInstitucional: ['', Validators.required],
      nombres: ['', Validators.required],
      apellidos: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      tipoUsuario: ['', Validators.required],
      telefono: ['']
    });

    this.changeRoleForm = this.fb.group({
      userId: ['', [Validators.required, Validators.min(1)]],
      newRole: ['', Validators.required]
    });

    this.searchForm = this.fb.group({
      search: [''],
      tipoUsuario: [''],
      activo: ['']
    });

    // Escuchar cambios en el formulario de búsqueda
    this.searchForm.valueChanges.subscribe(values => {
      this.filterUsers();
    });
  }

  public loadUsers(): void {
    this.isLoadingUsers = true;
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = [...users];
        this.isLoadingUsers = false;
      },
      error: (error) => {
        console.error('Error cargando usuarios:', error);
        this.snackBar.open('Error al cargar usuarios', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
        this.isLoadingUsers = false;
      }
    });
  }

  private loadUserStats(): void {
    this.userService.getUserStats().subscribe({
      next: (stats) => {
        this.userStats = {
          estudiantes: stats.estudiantes,
          docentes: stats.docentes,
          coordinadores: stats.coordinadores,
          administradores: stats.administradores
        };
      },
      error: (error) => {
        console.error('Error cargando estadísticas:', error);
      }
    });
  }

  private filterUsers(): void {
    const formValue = this.searchForm.value;
    let filtered = [...this.users];

    // Filtrar por búsqueda de texto
    if (formValue.search && formValue.search.trim()) {
      const searchTerm = formValue.search.toLowerCase().trim();
      filtered = filtered.filter(user =>
        user.nombres.toLowerCase().includes(searchTerm) ||
        user.apellidos?.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.codigoInstitucional.toLowerCase().includes(searchTerm)
      );
    }

    // Filtrar por tipo de usuario
    if (formValue.tipoUsuario) {
      filtered = filtered.filter(user => user.tipoUsuario === formValue.tipoUsuario);
    }

    // Filtrar por estado activo
    if (formValue.activo !== '' && formValue.activo !== null) {
      const isActive = formValue.activo === 'true';
      filtered = filtered.filter(user => user.activo === isActive);
    }

    this.filteredUsers = filtered;
  }

  setActiveTab(tabIndex: number): void {
    this.activeTab = tabIndex;
    // Si cambiamos al tab de lista de usuarios, recargar datos
    if (tabIndex === 2) {
      this.loadUsers();
    }
  }

 createUser(): void {
  if (this.createUserForm.valid) {
    this.isCreatingUser = true;

    const userData: RegisterRequest = this.createUserForm.value;

    // CAMBIO: Usar authService.adminRegister en lugar de userService.createUser
    this.authService.adminRegister(userData).subscribe({
      next: (response) => {
        this.snackBar.open('Usuario creado exitosamente', 'Cerrar', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.resetCreateForm();
        this.loadUsers();
        this.loadUserStats();
      },
      error: (error) => {
        this.snackBar.open(error || 'Error al crear usuario', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      },
      complete: () => {
        this.isCreatingUser = false;
      }
    });
  }
}

  changeRole(): void {
    if (this.changeRoleForm.valid) {
      this.isChangingRole = true;

      const changeData: ChangeRoleRequest = this.changeRoleForm.value;

      // Para este ejemplo, actualizaremos el usuario directamente
      // En tu caso, necesitarás implementar el endpoint changeRole en tu backend
      this.userService.updateUser(changeData.userId, { tipoUsuario: changeData.newRole }).subscribe({
        next: (response) => {
          this.snackBar.open('Rol cambiado exitosamente', 'Cerrar', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.resetChangeRoleForm();
          this.loadUsers(); // Recargar la lista
          this.loadUserStats(); // Actualizar estadísticas
        },
        error: (error) => {
          this.snackBar.open(error || 'Error al cambiar rol', 'Cerrar', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        },
        complete: () => {
          this.isChangingRole = false;
        }
      });
    }
  }

  // Métodos para gestionar usuarios en la tabla
  editUser(user: User): void {
    // TODO: Implementar modal de edición
    console.log('Editar usuario:', user);
    this.snackBar.open('Función de edición próximamente', 'Cerrar', {
      duration: 3000
    });
  }

  toggleUserStatus(user: User): void {
    const newStatus = !user.activo;
     this.userService.toggleUserStatus(user.id!, newStatus).subscribe({
      next: () => {
        user.activo = newStatus;
        this.snackBar.open(
          `Usuario ${newStatus ? 'activado' : 'desactivado'} exitosamente`,
          'Cerrar',
          { duration: 3000, panelClass: ['success-snackbar'] }
        );
        this.loadUserStats();
      },
      error: (error) => {
        console.error('Error al cambiar estado:', error);
        this.snackBar.open(error || 'Error al cambiar estado', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  deleteUser(user: User): void {
  if (confirm(`¿Está seguro de eliminar al usuario ${user.nombres} ${user.apellidos}?`)) {
    this.userService.deleteUser(user.id!).subscribe({
      next: (response) => {
        console.log('Usuario eliminado exitosamente:', response);
        this.snackBar.open(response.message, 'Cerrar', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.loadUsers();
        this.loadUserStats();
      },
      error: (errorMessage) => {
        console.error('Error al eliminar usuario:', errorMessage);
        this.snackBar.open(errorMessage, 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }
}

  resetCreateForm(): void {
    this.createUserForm.reset();
    Object.keys(this.createUserForm.controls).forEach(key => {
      this.createUserForm.get(key)?.setErrors(null);
    });
  }

  resetChangeRoleForm(): void {
    this.changeRoleForm.reset();
    Object.keys(this.changeRoleForm.controls).forEach(key => {
      this.changeRoleForm.get(key)?.setErrors(null);
    });
  }

  clearSearch(): void {
    this.searchForm.reset();
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  // Métodos auxiliares
  getRoleIcon(tipoUsuario?: TipoUsuarioEnum): string {
    switch (tipoUsuario) {
      case TipoUsuarioEnum.ESTUDIANTE: return 'school';
      case TipoUsuarioEnum.DOCENTE: return 'person';
      case TipoUsuarioEnum.COORDINADOR: return 'supervisor_account';
      case TipoUsuarioEnum.ADMINISTRADOR: return 'admin_panel_settings';
      default: return 'person';
    }
  }

  getRoleClass(tipoUsuario?: TipoUsuarioEnum): string {
    return tipoUsuario || 'unknown';
  }

  exportUserData(): void {
    // TODO: Implementar exportación
    this.snackBar.open('Función de exportación próximamente', 'Cerrar', {
      duration: 3000
    });
  }
}

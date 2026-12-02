import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { RolService } from '../../services/rol-service';
import { UsuarioService } from '../../services/usuario-service';
import { Rol } from '../../models/rol';
import { UsuarioRegistro } from '../../models/usuario';

interface UsuarioFormControls {
  nombres: FormControl<string>;
  apellidos: FormControl<string>;
  dni: FormControl<string>;
  login: FormControl<string>;
  password: FormControl<string>;
  confirmaPassword: FormControl<string>;
  correo: FormControl<string>;
  fechaNacimiento: FormControl<string>;
  direccion: FormControl<string>;
  idRoles: FormControl<number[]>;
}

// Validador a nivel de formulario: password y confirmación deben ser iguales
function passwordsIguales(group: AbstractControl): ValidationErrors | null {
  const pass = group.get('password')?.value;
  const conf = group.get('confirmaPassword')?.value;
  return pass === conf ? null : { passwordsDistintos: true };
}

@Component({
  selector: 'app-registro-usuario',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MenuComponent
  ],
  templateUrl: './registro-usuario.html',
  styleUrl: './registro-usuario.css',
})
export class RegistroUsuario {

  forms!: FormGroup<UsuarioFormControls>;

  lstRoles = signal<Rol[]>([]);

  hidePassword = true;

  // Fecha máxima permitida (hoy) en formato yyyy-MM-dd
  hoy = new Date().toISOString().substring(0, 10);

  private readonly rolService = inject(RolService);
  private readonly usuarioService = inject(UsuarioService);

  ngOnInit(): void {
    this.forms = new FormGroup<UsuarioFormControls>(
      {
        nombres: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
        }),
        apellidos: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
        }),
        dni: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.pattern(/^[0-9]{8}$/)],
        }),
        login: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(3), Validators.maxLength(15)],
        }),
        password: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.minLength(4), Validators.maxLength(50)],
        }),
        confirmaPassword: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required],
        }),
        correo: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required, Validators.email, Validators.maxLength(45)],
        }),
        fechaNacimiento: new FormControl('', {
          nonNullable: true,
          validators: [Validators.required],
        }),
        direccion: new FormControl('', {
          nonNullable: true,
          validators: [Validators.maxLength(200)],
        }),
        idRoles: new FormControl<number[]>([], {
          nonNullable: true,
          validators: [Validators.required], // al menos un rol
        }),
      },
      { validators: [passwordsIguales] }
    );

    this.rolService.listaActivos().subscribe({
      next: (lista: Rol[]) => {
        this.lstRoles.set(lista);
      },
    });
  }

  enviar() {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();
    const datos: UsuarioRegistro = {
      nombres: raw.nombres.trim(),
      apellidos: raw.apellidos.trim(),
      dni: raw.dni,
      login: raw.login.trim(),
      password: raw.password,
      correo: raw.correo.trim(),
      fechaNacimiento: raw.fechaNacimiento, // el <input type="date"> ya entrega yyyy-MM-dd
      direccion: raw.direccion.trim(),
      idRoles: raw.idRoles,
    };

    this.usuarioService.registrarUsuario(datos).subscribe({
      next: (response: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: response?.mensaje ?? 'Usuario registrado correctamente',
          icon: 'info',
        });
        this.forms.reset({
          nombres: '', apellidos: '', dni: '', login: '', password: '',
          confirmaPassword: '', correo: '', fechaNacimiento: '', direccion: '', idRoles: [],
        });
      },
      error: (err: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: err?.error?.mensaje ?? 'No se pudo registrar el usuario',
          icon: 'error',
        });
      },
    });
  }
}

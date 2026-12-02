import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

import { PlatoService } from '../../services/plato-service';
import { Plato } from '../../models/plato';
import { MenuComponent } from "../../menu/menu.component";

/** Tipado de cada control del formulario */
interface PlatoFormControls {
  nombre: FormControl<string>;
  categoria: FormControl<string>;
  precio: FormControl<number | null>;
  tiempo: FormControl<number | null>;
  fechaIncorporacion: FormControl<Date | null>;
  nivelPicante: FormControl<string>;
  descripcion: FormControl<string>;
}

/** Valores iniciales reutilizables para reset */
const PLATO_FORM_INITIAL = {
  nombre: '',
  categoria: '',
  precio: null,
  tiempo: null,
  fechaIncorporacion: null,
  nivelPicante: '',
  descripcion: '',
};

/** Catálogos (ideal: mover a constants.ts o a un servicio) */
const CATEGORIAS = ['Entradas', 'Platos de Fondo', 'Postres', 'Bebidas', 'Especialidades'];
const NIVELES_PICANTE = ['Ninguno', 'Bajo', 'Medio', 'Alto'];

/** Validador: la fecha no puede ser futura */
const fechaNoFuturaValidator: ValidatorFn = (ctrl: AbstractControl): ValidationErrors | null => {
  const valor = ctrl.value;
  if (!valor) return null;
  const fecha = new Date(valor);
  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  return fecha > hoy ? { fechaFutura: true } : null;
};

@Component({
  selector: 'app-registro-plato-material',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MenuComponent
],
  templateUrl: './registro-plato-material.html',
  styleUrl: './registro-plato-material.css',
})
export class RegistroPlatoMaterial implements OnInit {
  private platoService = inject(PlatoService);

  forms!: FormGroup<PlatoFormControls>;
  categorias = CATEGORIAS;
  nivelesPicante = NIVELES_PICANTE;

  /** Signal moderno para el estado de envío */
  isSubmitting = signal(false);

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.forms = new FormGroup<PlatoFormControls>({
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
        updateOn: 'blur',
      }),
      categoria: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      precio: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(0.5), Validators.max(9999)],
        updateOn: 'blur',
      }),
      tiempo: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(1), Validators.max(300)],
        updateOn: 'blur',
      }),
      fechaIncorporacion: new FormControl<Date | null>(null, {
        validators: [Validators.required, fechaNoFuturaValidator],
      }),
      nivelPicante: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      descripcion: new FormControl('', {
        nonNullable: true,
        validators: [Validators.maxLength(300)],
      }),
    });
  }

  /** Helper unificado para mensajes de error */
  getError(controlName: keyof PlatoFormControls): string {
    const ctrl = this.forms.get(controlName);
    if (!ctrl || !ctrl.errors || !ctrl.touched) return '';

    if (ctrl.hasError('required')) return 'Este campo es obligatorio';
    if (ctrl.hasError('minlength'))
      return `Mínimo ${ctrl.errors['minlength'].requiredLength} caracteres`;
    if (ctrl.hasError('maxlength'))
      return `Máximo ${ctrl.errors['maxlength'].requiredLength} caracteres`;
    if (ctrl.hasError('min')) return `El valor mínimo es ${ctrl.errors['min'].min}`;
    if (ctrl.hasError('max')) return `El valor máximo es ${ctrl.errors['max'].max}`;
    if (ctrl.hasError('fechaFutura')) return 'La fecha no puede ser futura';
    return '';
  }

  /** Envío con async/await + manejo de errores + confirmación */
  async enviar(): Promise<void> {
    if (this.forms.invalid || this.isSubmitting()) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();

    // 👇 Construye el payload con el shape exacto de Plato.
    // Los casts son seguros porque forms.invalid ya garantizó que no son null.
    // Si en tu modelo `fechaIncorporacion` es string, cambia la línea indicada abajo.
    const datos: Plato = {
      nombre: raw.nombre,
      categoria: raw.categoria,
      precio: raw.precio as number,
      tiempo: raw.tiempo as number,
      fechaIncorporacion: raw.fechaIncorporacion as Date,
      // Si tu Plato usa string: (raw.fechaIncorporacion as Date).toISOString().split('T')[0],
      nivelPicante: raw.nivelPicante,
      descripcion: raw.descripcion,
    };

    const confirm = await Swal.fire({
      title: '¿Registrar plato?',
      html: `<b>${datos.nombre}</b><br/>Categoría: ${datos.categoria}<br/>Precio: S/ ${datos.precio}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, registrar',
      cancelButtonText: 'Cancelar',
    });
    if (!confirm.isConfirmed) return;

    this.isSubmitting.set(true);
    try {
      const response = await firstValueFrom(this.platoService.registrarPlato(datos));
      await Swal.fire({
        title: 'UPC : Mensajes',
        text: response?.mensaje ?? 'Plato registrado correctamente',
        icon: 'info',
      });

      this.forms.reset(PLATO_FORM_INITIAL);
      this.forms.markAsPristine();
      this.forms.markAsUntouched();
    } catch (error: any) {
      const mensaje =
        error?.error?.mensaje ?? error?.message ?? 'Ocurrió un error al registrar el plato';
      await Swal.fire({ title: 'Error', text: mensaje, icon: 'error' });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
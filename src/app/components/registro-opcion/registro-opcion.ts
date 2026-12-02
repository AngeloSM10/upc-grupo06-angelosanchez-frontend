import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { OpcionService } from '../../services/opcion-service';
import { Opcion, TIPOS_OPCION } from '../../models/opcion';

interface OpcionFormControls {
  nombre: FormControl<string>;
  ruta: FormControl<string>;
  tipo: FormControl<number | null>;
  estado: FormControl<string>;
}

@Component({
  selector: 'app-registro-opcion',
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
  templateUrl: './registro-opcion.html',
  styleUrl: './registro-opcion.css',
})
export class RegistroOpcion {

  forms!: FormGroup<OpcionFormControls>;

  lstTipos = TIPOS_OPCION;

  private readonly opcionService = inject(OpcionService);

  ngOnInit(): void {
    this.forms = new FormGroup<OpcionFormControls>({
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(45)],
      }),
      ruta: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]+$/)],
      }),
      tipo: new FormControl<number | null>(null, {
        validators: [Validators.required],
      }),
      estado: new FormControl('1', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    });
  }

  enviar() {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();
    const datos: Opcion = {
      nombre: raw.nombre.trim(),
      ruta: raw.ruta.trim(),
      tipo: raw.tipo as number,
      estado: raw.estado,
    };

    this.opcionService.registrarOpcion(datos).subscribe({
      next: (response: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: response?.mensaje ?? 'Opción registrada correctamente',
          icon: 'info',
        });
        this.forms.reset({ nombre: '', ruta: '', tipo: null, estado: '1' });
      },
      error: (err: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: err?.error?.mensaje ?? 'No se pudo registrar la opción',
          icon: 'error',
        });
      },
    });
  }
}

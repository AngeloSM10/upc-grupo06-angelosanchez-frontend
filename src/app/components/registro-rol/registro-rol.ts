import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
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
import { RolService } from '../../services/rol-service';
import { Opcion, TIPOS_OPCION } from '../../models/opcion';
import { RolRegistro } from '../../models/rol';

interface RolFormControls {
  nombre: FormControl<string>;
  estado: FormControl<string>;
  idOpciones: FormControl<number[]>;
}

interface GrupoOpciones {
  titulo: string;
  opciones: Opcion[];
}

@Component({
  selector: 'app-registro-rol',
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
  templateUrl: './registro-rol.html',
  styleUrl: './registro-rol.css',
})
export class RegistroRol {

  forms!: FormGroup<RolFormControls>;

  // Opciones activas agrupadas por tipo (Registro, Consulta, CRUD, Transacción)
  lstGrupos = signal<GrupoOpciones[]>([]);

  private readonly opcionService = inject(OpcionService);
  private readonly rolService = inject(RolService);

  ngOnInit(): void {
    this.forms = new FormGroup<RolFormControls>({
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(45)],
      }),
      estado: new FormControl('1', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      idOpciones: new FormControl<number[]>([], {
        nonNullable: true,
        validators: [Validators.required], // al menos una opción
      }),
    });

    this.cargaOpciones();
  }

  private cargaOpciones() {
    this.opcionService.listaActivas().subscribe({
      next: (lista: Opcion[]) => {
        this.lstGrupos.set(TIPOS_OPCION
          .map(t => ({
            titulo: t.nombre,
            opciones: lista.filter(o => o.tipo === t.id),
          }))
          .filter(g => g.opciones.length > 0));
      },
    });
  }

  enviar() {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();
    const datos: RolRegistro = {
      nombre: raw.nombre.trim(),
      estado: raw.estado,
      idOpciones: raw.idOpciones,
    };

    this.rolService.registrarRol(datos).subscribe({
      next: (response: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: response?.mensaje ?? 'Rol registrado correctamente',
          icon: 'info',
        });
        this.forms.reset({ nombre: '', estado: '1', idOpciones: [] });
      },
      error: (err: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: err?.error?.mensaje ?? 'No se pudo registrar el rol',
          icon: 'error',
        });
      },
    });
  }
}

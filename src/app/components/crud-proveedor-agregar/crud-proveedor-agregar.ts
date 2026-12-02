import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { Datacatalogo } from '../../models/datacatalogo';
import { Pais } from '../../models/pais';
import { ProveedorService } from '../../services/proveedor-service';
import { UtilService } from '../../services/util-service';

interface AgregarFormControls {
  nombre: FormControl<string>;
  dni: FormControl<string>;
  tipo: FormControl<number | null>;
  pais: FormControl<number | null>;
}

@Component({
  selector: 'app-crud-proveedor-agregar',
  imports: [
    CommonModule, ReactiveFormsModule,
    MatToolbarModule, MatButtonModule, MatInputModule, MatFormFieldModule, MatSelectModule,
    MatDialogModule
  ],
  templateUrl: './crud-proveedor-agregar.html',
  styleUrl: './crud-proveedor-agregar.css'
})
export class CrudProveedorAgregar implements OnInit {

  private utilService = inject(UtilService);
  private proveedorService = inject(ProveedorService);
  private dialogRef = inject(MatDialogRef<CrudProveedorAgregar>);

  lstTipos = signal<Datacatalogo[]>([]);
  lstPaises = signal<Pais[]>([]);

  forms = new FormGroup<AgregarFormControls>({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    dni: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)] }),
    tipo: new FormControl<number | null>(null, [Validators.required]),
    pais: new FormControl<number | null>(null, [Validators.required]),
  });

  ngOnInit(): void {
    this.utilService.listaTipoProveedor().subscribe({ next: (r: any) => this.lstTipos.set(r) });
    this.utilService.listaPaises().subscribe({ next: (r: any) => this.lstPaises.set(r) });
  }

  registrarProveedor(): void {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const v = this.forms.getRawValue();
    const obj = {
      nombre: v.nombre.trim(),
      dni: v.dni.trim(),
      tipo: { idDataCatalogo: v.tipo },
      pais: { idPais: v.pais },
    };

    this.proveedorService.registraProveedor(obj).subscribe({
      next: (response: any) => {
        Swal.fire('Éxito', response?.mensaje ?? 'Proveedor registrado correctamente', 'success');
        // Se cierra recién cuando el backend respondió, para que la grilla se recargue con el dato nuevo
        this.dialogRef.close(1);
      },
      error: () => Swal.fire('Error', 'No se pudo registrar el proveedor', 'error'),
    });
  }
}

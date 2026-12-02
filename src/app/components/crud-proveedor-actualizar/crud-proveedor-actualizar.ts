import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { Datacatalogo } from '../../models/datacatalogo';
import { Pais } from '../../models/pais';
import { Proveedor } from '../../models/proveedor';
import { ProveedorService } from '../../services/proveedor-service';
import { UtilService } from '../../services/util-service';

interface ActualizarFormControls {
  nombre: FormControl<string>;
  dni: FormControl<string>;
  tipo: FormControl<number | null>;
  pais: FormControl<number | null>;
  estado: FormControl<number | null>;
}

@Component({
  selector: 'app-crud-proveedor-actualizar',
  imports: [
    CommonModule, ReactiveFormsModule,
    MatToolbarModule, MatButtonModule, MatInputModule, MatFormFieldModule, MatSelectModule,
    MatDialogModule
  ],
  templateUrl: './crud-proveedor-actualizar.html',
  styleUrl: './crud-proveedor-actualizar.css'
})
export class CrudProveedorActualizar implements OnInit {

  private utilService = inject(UtilService);
  private proveedorService = inject(ProveedorService);
  private dialogRef = inject(MatDialogRef<CrudProveedorActualizar>);
  data = inject<Proveedor>(MAT_DIALOG_DATA);

  lstTipos = signal<Datacatalogo[]>([]);
  lstPaises = signal<Pais[]>([]);

  // El formulario se crea ya con los datos del proveedor: los select quedan seleccionados al cargar las listas
  forms = new FormGroup<ActualizarFormControls>({
    nombre: new FormControl(this.data?.nombre ?? '', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    dni: new FormControl(this.data?.dni ?? '', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)] }),
    tipo: new FormControl<number | null>(this.data?.tipo?.idDataCatalogo ?? null, [Validators.required]),
    pais: new FormControl<number | null>(this.data?.pais?.idPais ?? null, [Validators.required]),
    estado: new FormControl<number | null>(this.data?.estado ?? null, [Validators.required]),
  });

  ngOnInit(): void {
    this.utilService.listaTipoProveedor().subscribe({ next: (r: any) => this.lstTipos.set(r) });
    this.utilService.listaPaises().subscribe({ next: (r: any) => this.lstPaises.set(r) });
  }

  actualizarProveedor(): void {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const v = this.forms.getRawValue();
    const obj = {
      idProveedor: this.data.idProveedor,
      nombre: v.nombre.trim(),
      dni: v.dni.trim(),
      tipo: { idDataCatalogo: v.tipo },
      pais: { idPais: v.pais },
      estado: v.estado,
    };

    this.proveedorService.actualizaProveedor(obj).subscribe({
      next: (response: any) => {
        Swal.fire('Éxito', response?.mensaje ?? 'Proveedor actualizado correctamente', 'success');
        // Se cierra recién cuando el backend respondió, para que la grilla se recargue con el dato nuevo
        this.dialogRef.close(1);
      },
      error: () => Swal.fire('Error', 'No se pudo actualizar el proveedor', 'error'),
    });
  }
}

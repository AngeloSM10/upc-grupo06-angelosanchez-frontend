import { CommonModule } from '@angular/common';
import { Component, inject, Inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UtilService } from '../../services/util-service';
import { Categoria } from '../../models/categoria';
import Swal from 'sweetalert2';
import { ProductoService } from '../../services/producto-service';
import { Producto } from '../../models/producto';
import { Ubigeo } from '../../models/ubigeo';
import { UbigeoService } from '../../services/ubigeo-service';
import { DocenteService } from '../../services/docente-service';
import { MenuComponent } from "../../menu/menu.component";
import { Docente } from '../../models/docente';

interface DocenteFormControls {
  nombre: FormControl<string>;
  departamento: FormControl<string | null>;
  provincia: FormControl<string | null>;
  distrito: FormControl<number | null>;
}

@Component({
  selector: 'app-registro-docente',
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
  templateUrl: './registro-docente.html',
  styleUrl: './registro-docente.css',
})
export class RegistroDocente {

    formsDoc!: FormGroup<DocenteFormControls>;

    // Mensajes de éxito / error (como en registro-plato)
    mensajeExito: string = '';
    mensajeError: string = '';

    //lista para llenar los combos
    lstDepartamentos: string[] = [];
    lstProvincias: string[] = [];
    lstDistritos: Ubigeo[] = [];

    //importar los services
    private readonly ubigeoService = inject(UbigeoService);
    private readonly docenteService = inject(DocenteService);

    //se ejecutar al inicio se usa para cargar componentes del formulario
    ngOnInit(): void {

        this.formsDoc = new FormGroup<DocenteFormControls>({
              nombre: new FormControl('', {
                nonNullable: true,
                validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
              }),
              departamento: new FormControl<string | null>(null, {
                validators: [Validators.required],
              }),
              provincia: new FormControl<string | null>(null, {
                validators: [Validators.required],
              }),
               distrito: new FormControl<number | null>(null, {
                validators: [Validators.required],
              }),     
            });


        this.ubigeoService.listaDepartamento().subscribe(
            {
              next: (response:any) => {
                  this.lstDepartamentos = response;
              }
            }
        );
    }

    //Para enviar datos al backend
    enviar(){

      if (this.formsDoc.invalid) {
        this.formsDoc.markAllAsTouched();
        return;
      }

      const raw = this.formsDoc.getRawValue();
      const distrito = this.lstDistritos.find(d => d.idUbigeo === raw.distrito);

      const datos: Docente = {
        nombres: raw.nombre.trim(),
        ubigeo: {
          idUbigeo: raw.distrito as number,
          departamento: raw.departamento as string,
          provincia: raw.provincia as string,
          distrito: distrito?.distrito ?? ''
        }
      };

      this.docenteService.registrarDocente(datos).subscribe({
        next: (response: any) => {
          this.mensajeExito = response?.mensaje ?? 'Docente registrado correctamente';
          this.mensajeError = '';
          console.log('Objeto guardado:', response?.data);

          // Limpiar formulario y combos dependientes
          this.formsDoc.reset({ nombre: '', departamento: null, provincia: null, distrito: null });
          this.lstProvincias = [];
          this.lstDistritos = [];
        },
        error: (err: any) => {
          console.error('Error al registrar:', err);
          this.mensajeError = err?.error?.mensaje ?? 'Ocurrió un error al registrar el docente.';
          this.mensajeExito = '';
        }
      });
    }

    cargaProvincia(){
      console.log(">>> cargaProvincia >> ");
      this.formsDoc.patchValue({ provincia: null, distrito: null });
      this.lstProvincias = [];
      this.lstDistritos = [];
      let objDepa =  this.formsDoc.value.departamento;
      console.log(">>> objDepa >> ", objDepa);

      this.ubigeoService.listaProvincia(objDepa!).subscribe(
            {
              next: (response:any) => {
                  this.lstProvincias = response;
              }
            }
        );
    }

     cargaDistrito(){
      console.log(">>> cargaDistrito >> ");
      this.formsDoc.patchValue({ distrito: null });
      this.lstDistritos = [];
      let objDepa =  this.formsDoc.value.departamento;
      let objProv =  this.formsDoc.value.provincia;
      console.log(">>> objDepa >> ", objDepa);
      console.log(">>> objProv >> ", objProv);

      this.ubigeoService.listaDistrito(objDepa!,objProv!).subscribe(
            {
              next: (response:any) => {
                  this.lstDistritos = response;
              }
            }
        );
    }
}

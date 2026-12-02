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
import { ConsultaDinamicaProveedor } from "../consulta-dinamica-proveedor/consulta-dinamica-proveedor";
import { LoginComponent } from "../../auth/login.component";
import { MenuComponent } from "../../menu/menu.component";
interface ProductoFormControls {
  nombre: FormControl<string>;
  precio: FormControl<number | null>;
  stock: FormControl<number | null>;
  categoria: FormControl<number | null>;
}

@Component({
  selector: 'app-registro-producto',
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
  templateUrl: './registro-producto.html',
  styleUrl: './registro-producto.css',
})
export class RegistroProducto {

  forms!: FormGroup<ProductoFormControls>;

  lstCategorias: Categoria[] = [];

  private readonly utilService = inject(UtilService);
  private readonly productoService = inject(ProductoService);

  ngOnInit(): void {

    
    this.forms = new FormGroup<ProductoFormControls>({
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
        updateOn: 'blur',
      }),
      precio: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(0.5), Validators.max(9999)],
        updateOn: 'blur',
      }),
      stock: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(1), Validators.max(300)],
        updateOn: 'blur',
      }),
       categoria: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(1), Validators.max(300)],
        updateOn: 'blur',
      }),     
    });

    this.utilService.listaCategoriaProducto().subscribe({
        next: (response:any) => {
            this.lstCategorias = response;
        }
    });

  }

  enviar(){

    const raw = this.forms.getRawValue();
    const datos: Producto = {
      nombre: raw.nombre,
      precio: raw.precio as number,
      stock: raw.stock as number,
      categoria : {
          idCategoria : raw.categoria as number,
          descripcion : ''
      } ,
    };
    this.productoService.registrarProducto(datos).subscribe({
        next: (response:any) => {
              Swal.fire({
                 title: 'UPC : Mensajes',
                  text: response?.mensaje ?? 'Producto registrado correctamente',
                  icon: 'info',
              });
              
        }
    });

  }
  
}

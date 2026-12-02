import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { Datacatalogo } from '../../models/datacatalogo';
import { Pais } from '../../models/pais';
import { Proveedor } from '../../models/proveedor';
import { ProveedorService } from '../../services/proveedor-service';
import { UtilService } from '../../services/util-service';
import { CrudProveedorAgregar } from '../crud-proveedor-agregar/crud-proveedor-agregar';
import { CrudProveedorActualizar } from '../crud-proveedor-actualizar/crud-proveedor-actualizar';

interface FiltroFormControls {
  nombre: FormControl<string>;
  dni: FormControl<string>;
  pais: FormControl<number | null>;
  tipo: FormControl<number | null>;
  estado: FormControl<number | null>;
}

@Component({
  selector: 'app-crud-proveedor',
  imports: [
    CommonModule, ReactiveFormsModule,
    MatToolbarModule, MatButtonModule, MatInputModule, MatFormFieldModule, MatSelectModule,
    MatTableModule, MatPaginatorModule, MatIconModule, MatSlideToggleModule,
    MatProgressBarModule, MatDialogModule,
    MenuComponent
  ],
  templateUrl: './crud-proveedor.html',
  styleUrl: './crud-proveedor.css',
})
export class CrudProveedor implements OnInit, AfterViewInit {

  private proveedorService = inject(ProveedorService);
  private utilService = inject(UtilService);
  private dialog = inject(MatDialog);

  forms!: FormGroup<FiltroFormControls>;
  cargando = signal(false);

  lstPaises = signal<Pais[]>([]);
  lstTipos = signal<Datacatalogo[]>([]);

  dataSource = new MatTableDataSource<Proveedor>([]);
  displayedColumns = ['codigo', 'nombre', 'dni', 'pais', 'tipo', 'estado', 'acciones'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.forms = new FormGroup<FiltroFormControls>({
      nombre: new FormControl('', { nonNullable: true }),
      dni: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^\d{8}$/)] }),
      pais: new FormControl<number | null>(-1),
      tipo: new FormControl<number | null>(-1),
      estado: new FormControl<number | null>(-1),
    });

    this.utilService.listaPaises().subscribe({ next: (r: any) => this.lstPaises.set(r) });
    this.utilService.listaTipoProveedor().subscribe({ next: (r: any) => this.lstTipos.set(r) });

    this.consultaProveedor();   // carga inicial con todos
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  filtrar(): void {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }
    this.consultaProveedor();
  }

  consultaProveedor(): void {
    const raw = this.forms.getRawValue();
    this.cargando.set(true);
    this.proveedorService
      .consultaDinamica(raw.nombre, raw.dni, raw.estado as number, raw.tipo as number, raw.pais as number)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (data: any) => {
          this.dataSource.data = data;
          this.paginator?.firstPage();
        },
        error: () => Swal.fire('Error', 'No se pudo consultar los proveedores.', 'error'),
      });
  }

  eliminaProveedor(obj: Proveedor): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Luego de eliminar no se podrá revertir',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, ¡elimina!'
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.proveedorService.eliminaProveedor(obj.idProveedor ?? 0).subscribe({
        next: (data: any) => {
          this.consultaProveedor();
          Swal.fire({ title: 'Eliminación', text: data?.mensaje, icon: 'success' });
        },
        error: () => Swal.fire('Error', 'No se pudo eliminar el proveedor', 'error'),
      });
    });
  }

  // Cambia Activo/Inactivo. Se envía una copia: la grilla se recarga con lo que responda el backend.
  updateEstado(obj: Proveedor): void {
    const copia = { ...obj, estado: obj.estado == 1 ? 0 : 1 };
    this.proveedorService.actualizaProveedor(copia).subscribe({
      next: () => this.consultaProveedor(),
      error: () => {
        Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
        this.consultaProveedor();   // devuelve el interruptor a su valor real
      },
    });
  }

  openDialogRegistrar(): void {
    this.dialog.open(CrudProveedorAgregar, { width: '720px', maxWidth: '95vw' })
      .afterClosed().subscribe(result => {
        if (result === 1) this.consultaProveedor();
      });
  }

  openDialogActualizar(obj: Proveedor): void {
    this.dialog.open(CrudProveedorActualizar, { width: '720px', maxWidth: '95vw', data: obj })
      .afterClosed().subscribe(result => {
        if (result === 1) this.consultaProveedor();
      });
  }
}

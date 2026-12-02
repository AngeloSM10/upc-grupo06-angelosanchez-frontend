import { CommonModule } from '@angular/common';
import { Component, inject, signal, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ProveedorService } from '../../services/proveedor-service';
import { UtilService } from '../../services/util-service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Pais } from '../../models/pais';
import { Datacatalogo } from '../../models/datacatalogo';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs';
import { Proveedor } from '../../models/proveedor';
import { MenuComponent } from '../../menu/menu.component';

interface ProveedorFormControls {
  nombre: FormControl<string>;
  dni: FormControl<string>;
  pais: FormControl<number | null>;
  tipo: FormControl<number | null>;
  estado: FormControl<number | null>;
}

@Component({
  selector: 'app-consulta-dinamica-proveedor',
  imports: [CommonModule, MatTableModule, MatIconModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatToolbarModule,
    MatButtonModule, MatPaginatorModule, MatSortModule, MatProgressBarModule, MenuComponent],
  templateUrl: './consulta-dinamica-proveedor.html',
  styleUrl: './consulta-dinamica-proveedor.css',
})
export class ConsultaDinamicaProveedor implements OnInit, AfterViewInit {

  private proveedorService = inject(ProveedorService);
  private utilService = inject(UtilService);

  forms2!: FormGroup<ProveedorFormControls>;
  cargando = signal(false);

  lstPaises = signal<Pais[]>([]);
  lstTipos = signal<Datacatalogo[]>([]);

  dataSource = new MatTableDataSource<Proveedor>([]);
  displayedColumns = ['idProveedor', 'nombre', 'dni', 'pais', 'tipoProveedor', 'estado', 'fechacreacion'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.forms2 = new FormGroup<ProveedorFormControls>({
      nombre: new FormControl('', { nonNullable: true }),
      dni: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^\d{8}$/)] }),
      pais: new FormControl<number | null>(-1),
      tipo: new FormControl<number | null>(-1),
      estado: new FormControl<number | null>(-1),
    });

    this.utilService.listaPaises().subscribe({ next: (r: any) => this.lstPaises.set(r) });
    this.utilService.listaTipoProveedor().subscribe({ next: (r: any) => this.lstTipos.set(r) });

    this.dataSource.sortingDataAccessor = (p: any, columna: string) => {
      switch (columna) {
        case 'pais':          return p.pais?.nombre?.toLowerCase() ?? '';
        case 'tipoProveedor': return p.tipo?.descripcion?.toLowerCase() ?? '';
        case 'fechacreacion': return p.fechaRegistro ? new Date(p.fechaRegistro).getTime() : 0;
        case 'nombre':
        case 'dni':           return (p[columna] ?? '').toString().toLowerCase();
        default:              return p[columna];
      }
    };

    // Búsqueda rápida: también busca en País y Tipo (campos anidados)
    this.dataSource.filterPredicate = (p: any, filtro: string) =>
      [p.idProveedor, p.nombre, p.dni, p.pais?.nombre, p.tipo?.descripcion]
        .join(' ').toLowerCase().includes(filtro);

    this.buscar();   // carga inicial con todos
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filtrar() {
    if (this.forms2.invalid) {
      this.forms2.markAllAsTouched();
      return;
    }
    this.buscar();
  }

  limpiar() {
    this.forms2.reset({ nombre: '', dni: '', pais: -1, tipo: -1, estado: -1 });
    this.dataSource.filter = '';
    this.buscar();
  }

  aplicarFiltroRapido(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.paginator?.firstPage();
  }

  private buscar() {
    const raw = this.forms2.getRawValue();
    this.cargando.set(true);
    this.proveedorService
      .consultaDinamica(raw.nombre, raw.dni, raw.estado as number, raw.tipo as number, raw.pais as number)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (response: any) => {
          this.dataSource.data = response;
          this.paginator?.firstPage();
        },
        error: () => Swal.fire('Error', 'No se pudo consultar los proveedores.', 'error'),
      });
  }
}
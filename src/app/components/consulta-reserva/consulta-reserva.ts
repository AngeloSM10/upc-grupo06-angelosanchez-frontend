import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { ReservaService } from '../../services/reserva-service';
import { UtilService } from '../../services/util-service';
import { EstadoReservaCombo, Reserva } from '../../models/reserva';

interface ConsultaFormControls {
  cliente: FormControl<string>;
  estado: FormControl<number>;
}

@Component({
  selector: 'app-consulta-reserva',
  imports: [
    CommonModule, ReactiveFormsModule, MatTableModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatToolbarModule,
    MatButtonModule, MatPaginatorModule, MatSortModule, MatProgressBarModule,
    MenuComponent
  ],
  templateUrl: './consulta-reserva.html',
  styleUrl: './consulta-reserva.css',
})
export class ConsultaReserva implements OnInit, AfterViewInit {

  private readonly reservaService = inject(ReservaService);
  private readonly utilService = inject(UtilService);

  forms!: FormGroup<ConsultaFormControls>;
  cargando = signal(false);
  lstEstados = signal<EstadoReservaCombo[]>([]);

  dataSource = new MatTableDataSource<Reserva>([]);
  displayedColumns = ['idReserva', 'cliente', 'mesa', 'fecha', 'personas', 'estado'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    // Dos campos de consulta: cliente (texto) y estado (-1 = Todos)
    this.forms = new FormGroup<ConsultaFormControls>({
      cliente: new FormControl('', { nonNullable: true }),
      estado: new FormControl(-1, { nonNullable: true }),
    });

    this.utilService.listaEstadoReserva().subscribe({ next: (r) => this.lstEstados.set(r) });

    this.dataSource.sortingDataAccessor = (r: any, columna: string) => {
      switch (columna) {
        case 'cliente': return r.usuario?.nombreCompleto?.toLowerCase() ?? '';
        case 'mesa':    return r.mesa?.numeroMesa?.toLowerCase() ?? '';
        case 'fecha':   return r.fechaReserva ? new Date(r.fechaReserva).getTime() : 0;
        case 'personas': return r.numeroPersonas ?? 0;
        case 'estado':  return r.estadoReserva?.descripcion?.toLowerCase() ?? '';
        default:        return r[columna];
      }
    };

    // Búsqueda rápida sobre los resultados (incluye campos anidados)
    this.dataSource.filterPredicate = (r: any, filtro: string) =>
      [r.idReserva, r.usuario?.nombreCompleto, r.mesa?.numeroMesa, r.estadoReserva?.descripcion, r.numeroPersonas]
        .join(' ').toLowerCase().includes(filtro);

    this.buscar();   // carga inicial con todos
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filtrar(): void {
    this.buscar();
  }

  limpiar(): void {
    this.forms.reset({ cliente: '', estado: -1 });
    this.dataSource.filter = '';
    this.buscar();
  }

  aplicarFiltroRapido(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.paginator?.firstPage();
  }

  private buscar(): void {
    const raw = this.forms.getRawValue();
    this.cargando.set(true);
    this.reservaService.consultaDinamica(raw.cliente.trim(), raw.estado)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (response) => {
          this.dataSource.data = response;
          this.paginator?.firstPage();
        },
        error: () => Swal.fire('Error', 'No se pudo consultar las reservas.', 'error'),
      });
  }
}

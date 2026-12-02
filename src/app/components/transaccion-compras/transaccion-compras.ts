import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { CompraRequest, CompraResponse, ProductoCompra } from '../../models/compra';
import { Proveedor } from '../../models/proveedor';
import { TokenService } from '../../security/token.service';
import { CompraService } from '../../services/compra-service';
import { ProveedorService } from '../../services/proveedor-service';

/** Línea del "carrito" antes de enviar la compra. */
interface LineaCarrito {
  idProducto: number;
  nombre: string;
  precio: number;
  stock: number;      // stock actual en la base de datos
  cantidad: number;
}

/** Mensaje didáctico que explica qué pasó con la base de datos. */
interface ResultadoDemo {
  clase: 'ok' | 'rollback' | 'fantasma' | 'validacion';
  titulo: string;
  detalle: string;
}

@Component({
  selector: 'app-transaccion-compras',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatInputModule,
    MatSelectModule,
    MenuComponent
  ],
  templateUrl: './transaccion-compras.html',
  styleUrl: './transaccion-compras.css',
})
export class TransaccionCompras implements OnInit {

  private compraService = inject(CompraService);
  private proveedorService = inject(ProveedorService);
  private tokenService = inject(TokenService);

  // ---- Datos que vienen del backend ----
  lstProveedores = signal<Proveedor[]>([]);
  lstProductos = signal<ProductoCompra[]>([]);
  lstCompras = signal<CompraResponse[]>([]);

  // ---- Compra en edición ----
  idProveedor = signal<number | null>(null);
  idProducto = signal<number | null>(null);
  cantidad = signal<number>(1);
  lineas = signal<LineaCarrito[]>([]);

  total = computed(() =>
    Math.round(this.lineas().reduce((acc, l) => acc + l.precio * l.cantidad, 0) * 100) / 100);

  // ---- Usuario logeado (quien registra la compra) ----
  idUsuario: number | null = null;
  nombreUsuario = '';

  // ---- Panel de demostración para la clase ----
  conTransaccion = signal(true);                 // true -> /compra   false -> /compra/sin-transaccion
  simularError = signal(false);                  // error al final, ya guardado todo
  forzarProductoInexistente = signal(false);     // agrega una línea con un producto que no existe

  enviando = signal(false);
  resultado = signal<ResultadoDemo | null>(null);
  ultimaCompra = signal<CompraResponse | null>(null);

  ngOnInit(): void {
    const id = this.tokenService.getUserId();
    this.idUsuario = id ? Number(id) : null;
    this.nombreUsuario = this.tokenService.getUserNameComplete() || '';

    // Solo proveedores ACTIVOS (estado = 1): nombre, dni, pais, tipo = vacío / -1 = "todos"
    // consultaDinamica(nombre, dni, estado, tipo, pais): -1 = "todos"
    this.proveedorService.consultaDinamica('', '-1', 1, -1, -1)
      .subscribe({ next: (data: any) => this.lstProveedores.set(data) });

    this.recargar();
  }

  /** Vuelve a leer stock y compras: así se ve lo que SÍ quedó guardado en la base de datos. */
  recargar(): void {
    this.compraService.listaProductos().subscribe({ next: (data) => this.lstProductos.set(data) });
    this.compraService.lista().subscribe({ next: (data) => this.lstCompras.set(data) });
  }

  // =====================================================================
  //  Carrito
  // =====================================================================
  agregarLinea(): void {
    const producto = this.lstProductos().find(p => p.idProducto === this.idProducto());
    const cant = Math.floor(Number(this.cantidad()));

    if (!producto) {
      Swal.fire('Atención', 'Seleccione un producto', 'warning');
      return;
    }
    if (!cant || cant <= 0) {
      Swal.fire('Atención', 'La cantidad debe ser mayor a 0', 'warning');
      return;
    }

    const actual = this.lineas();
    const existente = actual.find(l => l.idProducto === producto.idProducto);
    if (existente) {
      // El backend no acepta el mismo producto dos veces: se acumula la cantidad
      this.lineas.set(actual.map(l =>
        l.idProducto === producto.idProducto ? { ...l, cantidad: l.cantidad + cant } : l));
    } else {
      this.lineas.set([...actual, {
        idProducto: producto.idProducto!,
        nombre: producto.nombre ?? '',
        precio: producto.precio ?? 0,
        stock: producto.stock ?? 0,
        cantidad: cant
      }]);
    }
    this.idProducto.set(null);
    this.cantidad.set(1);
  }

  quitarLinea(idProducto: number): void {
    this.lineas.set(this.lineas().filter(l => l.idProducto !== idProducto));
  }

  limpiar(): void {
    this.lineas.set([]);
    this.idProveedor.set(null);
    this.idProducto.set(null);
    this.cantidad.set(1);
    this.resultado.set(null);
    this.ultimaCompra.set(null);
  }

  onCantidad(event: Event): void {
    this.cantidad.set(Number((event.target as HTMLInputElement).value));
  }

  // =====================================================================
  //  Registrar la compra (envía TODO en una sola petición)
  // =====================================================================
  registrar(): void {
    if (this.idUsuario === null) {
      Swal.fire('Atención', 'Debe iniciar sesión para registrar una compra', 'warning');
      return;
    }
    if (this.idProveedor() === null) {
      Swal.fire('Atención', 'Seleccione un proveedor', 'warning');
      return;
    }
    if (this.lineas().length === 0) {
      Swal.fire('Atención', 'Agregue al menos un producto', 'warning');
      return;
    }

    const detalle = this.lineas().map(l => ({ idProducto: l.idProducto, cantidad: l.cantidad }));
    if (this.forzarProductoInexistente()) {
      detalle.push({ idProducto: 999999, cantidad: 1 });   // producto que no existe
    }

    const request: CompraRequest = {
      idProveedor: this.idProveedor()!,
      idUsuario: this.idUsuario,
      simularError: this.simularError(),
      detalle
    };

    const conTx = this.conTransaccion();
    this.enviando.set(true);
    this.resultado.set(null);

    this.compraService.registra(request, conTx)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (response: any) => {
          this.ultimaCompra.set(response?.data ?? null);
          this.resultado.set({
            clase: 'ok',
            titulo: 'COMMIT: la compra se guardó completa',
            detalle: 'Se insertó la cabecera, el detalle y se actualizó el stock de cada producto.'
          });
          Swal.fire('Éxito', response?.mensaje, 'success');
          this.lineas.set([]);
          this.recargar();
        },
        error: (err: any) => {
          const mensaje = err?.error?.mensaje ?? 'No se pudo registrar la compra';
          const esValidacionPrevia = err?.status === 400 && !this.forzarProductoInexistente();

          if (esValidacionPrevia) {
            this.resultado.set({
              clase: 'validacion',
              titulo: 'Regla de negocio incumplida',
              detalle: 'Falló ANTES de escribir en la base de datos: no hubo nada que deshacer.'
            });
          } else if (conTx) {
            this.resultado.set({
              clase: 'rollback',
              titulo: 'ROLLBACK: no quedó nada guardado',
              detalle: 'Aunque ya se había guardado la cabecera y algunas líneas, @Transactional deshizo todo. '
                     + 'Compare el stock y el historial: siguen igual que antes.'
            });
          } else {
            this.resultado.set({
              clase: 'fantasma',
              titulo: 'SIN transacción: quedaron datos a medias',
              detalle: 'La cabecera y las líneas anteriores al error SÍ se guardaron y el stock ya subió. '
                     + 'Mire el historial: hay una compra inconsistente.'
            });
          }
          Swal.fire(conTx ? 'Error (con rollback)' : 'Error (sin transacción)', mensaje, 'error');
          this.recargar();
        }
      });
  }

  /** Una compra es "inconsistente" si quedó sin detalle o con total 0. */
  esInconsistente(c: CompraResponse): boolean {
    return !c.detalle || c.detalle.length === 0 || !c.total;
  }
}

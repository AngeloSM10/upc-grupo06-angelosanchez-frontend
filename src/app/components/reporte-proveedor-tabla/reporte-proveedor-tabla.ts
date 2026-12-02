import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuComponent } from '../../menu/menu.component';
import { HttpClient } from '@angular/common/http';
import { AppSettings } from '../../app.settings';


const baseUrl = AppSettings.API_ENDPOINT + '/proveedor';

interface Seccion {
  titulo: string;
  columna: string;
  filas: { etiqueta: string; cantidad: number }[];
  total: number;
}

@Component({
  selector: 'app-reporte-proveedor-tabla',
  standalone: true,
  imports: [CommonModule, MenuComponent],
  templateUrl: './reporte-proveedor-tabla.html',
  styleUrls: ['./reporte-proveedor-tabla.css']
})
export class ReporteProveedorTabla implements OnInit {

  fecha = new Date();
  secciones = signal<Seccion[]>([
    { titulo: 'Proveedores por País',   columna: 'País',   filas: [], total: 0 },
    { titulo: 'Proveedores por Estado', columna: 'Estado', filas: [], total: 0 },
    { titulo: 'Proveedores por Tipo',   columna: 'Tipo',   filas: [], total: 0 },
    { titulo: 'Proveedores por Mes',    columna: 'Mes',    filas: [], total: 0 },
  ]);

  constructor(private http: HttpClient) {}

  private static readonly MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio',
    'Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  // Acepta objetos {pais, cantidad} o arreglos [pais, cantidad] (List<Object[]> de Spring)
  private normalizar(x: any, clave: string, esMes = false) {
    let etiqueta: any, cantidad: any;
    if (Array.isArray(x)) {
      [etiqueta, cantidad] = x;
    } else {
      etiqueta = x[clave];
      cantidad = x['cantidad'];
      if (etiqueta === undefined || cantidad === undefined) {
        const v = Object.values(x);          // plan B: primeras dos propiedades
        etiqueta = etiqueta ?? v[0];
        cantidad = cantidad ?? v[1];
      }
    }
    if (esMes) {
      const n = Number(etiqueta);
      if (n >= 1 && n <= 12) etiqueta = ReporteProveedorTabla.MESES[n - 1];
    }
    return { etiqueta: String(etiqueta ?? ''), cantidad: Number(cantidad ?? 0) };
  }

  ngOnInit() {
    this.http.get<any[]>(baseUrl + '/grafico/pais').subscribe(d =>
      this.cargar(0, d.map(x => this.normalizar(x, 'pais'))));
    this.http.get<any[]>(baseUrl + '/grafico/estado').subscribe(d =>
      this.cargar(1, d.map(x => this.normalizar(x, 'estado'))));
    this.http.get<any[]>(baseUrl + '/grafico/tipo').subscribe(d =>
      this.cargar(2, d.map(x => this.normalizar(x, 'tipo'))));
    this.http.get<any[]>(baseUrl + '/grafico/mes').subscribe(d =>
      this.cargar(3, d.map(x => this.normalizar(x, 'mes', true))));
  }

  private cargar(i: number, filas: { etiqueta: string; cantidad: number }[]) {
    const total = filas.reduce((sum, f) => sum + f.cantidad, 0);
    this.secciones.update(arr =>
      arr.map((s, idx) => (idx === i ? { ...s, filas, total } : s)));
  }

  imprimir() {
    window.print();
  }

  async exportarPdf() {
    const { jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Reporte de Proveedores', 14, 16);
    doc.setFontSize(10);
    doc.text('Fecha: ' + this.fecha.toLocaleString(), 14, 23);

    let y = 30;
    for (const s of this.secciones()) {
      doc.setFontSize(12);
      doc.text(s.titulo, 14, y);
      autoTable(doc, {
        startY: y + 3,
        head: [[s.columna, 'Cantidad']],
        body: s.filas.map(f => [f.etiqueta, String(f.cantidad)]),
        foot: [['Total', String(s.total)]],
        theme: 'grid',
        headStyles: { fillColor: [63, 81, 181] },
        footStyles: { fillColor: [232, 234, 246], textColor: 20 },
      });
      y = (doc as any).lastAutoTable.finalY + 12;
      if (y > 260) { doc.addPage(); y = 20; }
    }
    doc.save('reporte-proveedores.pdf');
  }

  async exportarExcel() {
    const XLSX = await import('xlsx');
    const wb = XLSX.utils.book_new();
    for (const s of this.secciones()) {
      const datos = [
        [s.columna, 'Cantidad'],
        ...s.filas.map(f => [f.etiqueta, f.cantidad]),
        ['Total', s.total],
      ];
      const ws = XLSX.utils.aoa_to_sheet(datos);
      ws['!cols'] = [{ wch: 28 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, ws, s.columna);
    }
    XLSX.writeFile(wb, 'reporte-proveedores.xlsx');
  }
}

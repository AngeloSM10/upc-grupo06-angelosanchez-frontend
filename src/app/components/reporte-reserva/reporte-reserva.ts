import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MenuComponent } from '../../menu/menu.component';
import { ReservaService } from '../../services/reserva-service';
import { ReservaGrafico } from '../../models/reserva';

@Component({
  selector: 'app-reporte-reserva',
  imports: [CommonModule, MatToolbarModule, MatCardModule, MatIconModule, BaseChartDirective, MenuComponent],
  templateUrl: './reporte-reserva.html',
  styleUrl: './reporte-reserva.css',
})
export class ReporteReserva implements OnInit {

  private readonly service = inject(ReservaService);

  // La app es zoneless: los datos de los gráficos viven en signals y se reemplazan completos
  estadoData = signal<ChartConfiguration<'doughnut'>['data']>({ labels: [], datasets: [] });
  mesaData = signal<ChartConfiguration<'bar'>['data']>({ labels: [], datasets: [] });
  mesData = signal<ChartConfiguration<'line'>['data']>({ labels: [], datasets: [] });

  totalReservas = signal(0);
  totalPersonas = signal(0);

  hasEstado = computed(() => (this.estadoData().labels?.length ?? 0) > 0);
  hasMesa = computed(() => (this.mesaData().labels?.length ?? 0) > 0);
  hasMes = computed(() => (this.mesData().labels?.length ?? 0) > 0);

  // ---------- Opciones ----------
  doughnutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Reservas por estado', font: { size: 16, weight: 'bold' } },
    },
  };

  barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Reservas y personas por mesa', font: { size: 16, weight: 'bold' } },
    },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Reservas por mes', font: { size: 16, weight: 'bold' } },
    },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  ngOnInit(): void {
    this.cargarEstado();
    this.cargarMesa();
    this.cargarMes();
  }

  private cargarEstado(): void {
    this.service.graficoPorEstado().subscribe({
      next: (data: ReservaGrafico[]) => {
        this.estadoData.set({
          labels: data.map(d => d.etiqueta),
          datasets: [{
            data: data.map(d => d.cantidad),
            backgroundColor: ['rgba(75, 192, 192, 0.8)', 'rgba(255, 99, 132, 0.8)', 'rgba(255, 205, 86, 0.8)', 'rgba(153, 102, 255, 0.8)'],
            borderWidth: 2,
          }],
        });
        this.totalReservas.set(data.reduce((a, d) => a + d.cantidad, 0));
        this.totalPersonas.set(data.reduce((a, d) => a + d.personas, 0));
      },
      error: (e) => console.error('Error al cargar reservas por estado', e),
    });
  }

  private cargarMesa(): void {
    this.service.graficoPorMesa().subscribe({
      next: (data: ReservaGrafico[]) => {
        this.mesaData.set({
          labels: data.map(d => d.etiqueta),
          datasets: [
            { data: data.map(d => d.cantidad), label: 'Reservas',
              backgroundColor: 'rgba(54, 162, 235, 0.7)', borderColor: 'rgba(54, 162, 235, 1)', borderWidth: 1 },
            { data: data.map(d => d.personas), label: 'Personas',
              backgroundColor: 'rgba(255, 159, 64, 0.7)', borderColor: 'rgba(255, 159, 64, 1)', borderWidth: 1 },
          ],
        });
      },
      error: (e) => console.error('Error al cargar reservas por mesa', e),
    });
  }

  private cargarMes(): void {
    this.service.graficoPorMes().subscribe({
      next: (data: ReservaGrafico[]) => {
        this.mesData.set({
          labels: data.map(d => d.etiqueta),
          datasets: [
            { data: data.map(d => d.cantidad), label: 'Reservas',
              backgroundColor: 'rgba(255, 99, 132, 0.2)', borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 2, pointRadius: 4, fill: true, tension: 0.3 },
            { data: data.map(d => d.personas), label: 'Personas',
              backgroundColor: 'rgba(75, 192, 192, 0.2)', borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 2, pointRadius: 4, fill: true, tension: 0.3 },
          ],
        });
      },
      error: (e) => console.error('Error al cargar reservas por mes', e),
    });
  }
}

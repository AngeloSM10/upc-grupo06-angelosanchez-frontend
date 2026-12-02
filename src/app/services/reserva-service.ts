import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';
import { Reserva, ReservaGrafico } from '../models/reserva';

const baseUrl = AppSettings.URL_ENDPOINT + '/reserva';

@Injectable({
  providedIn: 'root',
})
export class ReservaService {

  constructor(private http: HttpClient) {}

  // ===== Registrar =====
  registraReserva(obj: Reserva): Observable<Reserva> {
    return this.http.post<Reserva>(baseUrl, obj);
  }

  // ===== Consulta por 2 campos: cliente (texto) y estado (-1 = todos) =====
  consultaDinamica(cliente: string, estado: number): Observable<Reserva[]> {
    const params = new HttpParams()
      .set('cliente', cliente)
      .set('estado', estado);
    return this.http.get<Reserva[]>(baseUrl + '/consultaDinamica', { params });
  }

  // ===== Reporte con gráficos =====
  graficoPorEstado(): Observable<ReservaGrafico[]> {
    return this.http.get<ReservaGrafico[]>(baseUrl + '/grafico/estado');
  }

  graficoPorMesa(): Observable<ReservaGrafico[]> {
    return this.http.get<ReservaGrafico[]>(baseUrl + '/grafico/mesa');
  }

  graficoPorMes(): Observable<ReservaGrafico[]> {
    return this.http.get<ReservaGrafico[]>(baseUrl + '/grafico/mes');
  }
}

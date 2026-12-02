import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';
import { CompraRequest, CompraResponse, ProductoCompra } from '../models/compra';

@Injectable({
  providedIn: 'root',
})
export class CompraService {

  constructor(private http: HttpClient) {}

  /**
   * conTransaccion = true  -> POST /compra                  (service con @Transactional: todo o nada)
   * conTransaccion = false -> POST /compra/sin-transaccion  (mismo código, SIN @Transactional)
   */
  registra(obj: CompraRequest, conTransaccion: boolean): Observable<any> {
    const url = conTransaccion ? AppSettings.API_ENDPOINT + '/compra' : AppSettings.API_ENDPOINT + '/compra/sin-transaccion';
    return this.http.post<any>(url, obj);
  }

  lista(): Observable<CompraResponse[]> {
    return this.http.get<CompraResponse[]>(AppSettings.API_ENDPOINT + '/compra');
  }

  /** Productos del backend (tabla producto) con su stock actual. */
  listaProductos(): Observable<ProductoCompra[]> {
    return this.http.get<ProductoCompra[]>(AppSettings.API_ENDPOINT + '/producto');
  }
}

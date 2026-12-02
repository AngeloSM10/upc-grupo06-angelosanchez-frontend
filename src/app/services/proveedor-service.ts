import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';
import { ProveedorPais } from '../models/proveedorPais';
import { ProveedorEstado } from '../models/proveedorEstado';
import { ProveedorTipo } from '../models/ProveedorTipo';
import { ProveedorMes } from '../models/ProveedorMes';

const baseUrl = AppSettings.API_ENDPOINT + '/proveedor';

@Injectable({
  providedIn: 'root',
})
export class ProveedorService {

     constructor(private http: HttpClient) { }

     consultaDinamica(vnombre: string, vdni: string, vestado: number, vtipo: number, vpais: number) {
          const params = new HttpParams()
          .set('nombre', vnombre)
          .set('dni', vdni)
          .set('estado', vestado)
          .set('tipo', vtipo)
          .set('pais', vpais);
          return this.http.get(baseUrl + '/consultaDinamica', { params });
     }

     // ===== CRUD =====

     registraProveedor(obj: any): Observable<any> {
          return this.http.post<any>(baseUrl, obj);
     }

     actualizaProveedor(obj: any): Observable<any> {
          return this.http.put<any>(baseUrl + '/actualizaProveedor', obj);
     }

     eliminaProveedor(id: number): Observable<any> {
          return this.http.delete<any>(baseUrl + '/eliminaPorId/' + id);
     }

     // MÉTODOS PARA LOS GRÁFICOS

     cantidadPorPais(): Observable<ProveedorPais[]> {
     return this.http.get<ProveedorPais[]>(baseUrl + "/grafico/pais");
     }

     cantidadPorEstado(): Observable<ProveedorEstado[]> {
     return this.http.get<ProveedorEstado[]>(baseUrl + "/grafico/estado");
     }

     cantidadPorTipo(): Observable<ProveedorTipo[]> {
     return this.http.get<ProveedorTipo[]>(baseUrl + "/grafico/tipo");
     }

     cantidadPorMes(): Observable<ProveedorMes[]> {
     return this.http.get<ProveedorMes[]>(baseUrl + "/grafico/mes");
     }
}

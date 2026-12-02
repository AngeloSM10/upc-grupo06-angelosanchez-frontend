import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Producto } from '../models/producto';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})

export class ProductoService {

   constructor(private http: HttpClient){}

   registrarProducto(producto: Producto): Observable<any> {
       return this.http.post<any>(AppSettings.API_ENDPOINT + '/producto', producto);
   }
}

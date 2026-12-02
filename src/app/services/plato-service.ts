import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Plato } from '../models/plato';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class PlatoService {

  constructor(private http: HttpClient) {}

  registrarPlato(plato: Plato): Observable<any> {
    return this.http.post<any>(AppSettings.API_ENDPOINT + '/plato', plato);
  }

}


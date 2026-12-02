import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Docente } from '../models/docente';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class DocenteService {

    constructor(private http: HttpClient) {}

    registrarDocente(objDocente: Docente): Observable<any> {
      return this.http.post<any>(AppSettings.API_ENDPOINT + '/docente', objDocente);
    }
}

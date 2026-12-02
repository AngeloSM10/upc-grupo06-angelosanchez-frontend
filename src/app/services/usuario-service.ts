import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UsuarioRegistro } from '../models/usuario';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  constructor(private http: HttpClient) {}

  registrarUsuario(obj: UsuarioRegistro): Observable<any> {
    return this.http.post<any>(AppSettings.API_ENDPOINT + '/usuario', obj);
  }
}

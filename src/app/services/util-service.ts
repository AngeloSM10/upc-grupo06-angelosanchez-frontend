import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria } from '../models/categoria';
import { Pais } from '../models/pais';
import { Datacatalogo } from '../models/datacatalogo';
import { AppSettings } from '../app.settings';
import { EstadoReservaCombo, MesaCombo, UsuarioCombo } from '../models/reserva';


@Injectable({
  providedIn: 'root',
})
export class UtilService {

  constructor(private http: HttpClient){}

  listaCategoriaProducto(): Observable<Categoria[]>{
    return this.http.get<Categoria[]>(AppSettings.API_ENDPOINT + '/util/listaCategoriaDeProducto')
  }

  listaPaises(): Observable<Pais[]>{
    return this.http.get<Pais[]>(AppSettings.API_ENDPOINT + '/util/listaPais')
  }

  listaTipoProveedor(): Observable<Datacatalogo[]>{
    return this.http.get<Datacatalogo[]>(AppSettings.API_ENDPOINT + '/util/listaTipoProveedor')
  }

  listaUsuarios(): Observable<UsuarioCombo[]>{
    return this.http.get<UsuarioCombo[]>(AppSettings.API_ENDPOINT + '/util/listaUsuarios')
  }
  listaMesas(): Observable<MesaCombo[]>{
    return this.http.get<MesaCombo[]>(AppSettings.API_ENDPOINT + '/util/listaMesas')
  }
  listaEstadoReserva(): Observable<EstadoReservaCombo[]>{
    return this.http.get<EstadoReservaCombo[]>(AppSettings.API_ENDPOINT + '/util/listaEstadoReserva')
  }
}

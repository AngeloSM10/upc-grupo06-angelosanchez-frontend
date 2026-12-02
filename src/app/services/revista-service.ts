import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Revista } from '../models/revista';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class RevistaService {

     constructor(private http: HttpClient){}

     listaRevista(): Observable<Revista[]>{
       return this.http.get<Revista[]>(AppSettings.API_ENDPOINT + '/revistas')
     }

}

import { Component, OnInit } from '@angular/core';
import { TokenService } from '../security/token.service';
import { Opcion } from '../security/opcion';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MenuComponent } from '../menu/menu.component';


@Component({
  selector: 'app-index',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MenuComponent
  ],
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css']
})
export class IndexComponent implements OnInit {

  isLogged = false;
  nombreUsuario = "";
  accesos: Opcion[] = [];

  constructor(private tokenService: TokenService) { }

  ngOnInit() {
    if (this.tokenService.getToken()) {
      this.isLogged = true;
      this.nombreUsuario = this.tokenService.getUserNameComplete() || '';
      this.accesos = this.tokenService.getOpciones();
    } else {
      this.isLogged = false;
      this.nombreUsuario = '';
      this.accesos = [];
    }
  }

  // Icono según el tipo de opción
  icono(tipo?: number): string {
    switch (tipo) {
      case 1: return 'fa-edit';
      case 2: return 'fa-search';
      case 3: return 'fa-database';
      case 4: return 'fa-chart-line';
      case 5: return 'fa-user-shield';
      default: return 'fa-circle';
    }
  }

}

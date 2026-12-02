import { Component, OnInit } from '@angular/core';
import { Opcion } from '../security/opcion';
import { TokenService } from '../security/token.service';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterModule, RouterOutlet } from '@angular/router';

interface GrupoMenu {
  id: string;
  titulo: string;
  icono: string;
  opciones: Opcion[];
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    RouterLink,
    RouterLinkActive,
    NgIf,
    NgFor
  ],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit {

  isLogged = false;

  // Solo se guardan los grupos que tienen al menos una opción
  grupos: GrupoMenu[] = [];

  constructor(private tokenService: TokenService, private router: Router) {}

  ngOnInit() {
    this.isLogged = !!this.tokenService.getToken();

    const opciones = this.tokenService.getOpciones();

    const definicion = [
      { id: 'Registros',       titulo: 'Registros',              icono: 'fa-edit', tipo: 1 },
      { id: 'Consultas',       titulo: 'Consultas',              icono: 'fa-search', tipo: 2 },
      { id: 'Crud',            titulo: 'CRUD',                   icono: 'fa-database',      tipo: 3 },
      { id: 'Transacciones',   titulo: 'Transacciones - Reportes', icono: 'fa-chart-line',  tipo: 4 },
      { id: 'Administracion',  titulo: 'Administración',         icono: 'fa-user-shield',   tipo: 5 },
    ];

    this.grupos = definicion
      .map(d => ({
        id: d.id,
        titulo: d.titulo,
        icono: d.icono,
        opciones: opciones.filter(x => x.tipo === d.tipo)
      }))
      .filter(g => g.opciones.length > 0);
  }

  onLogOut(): void {
    this.tokenService.logOut();

    // El mensaje sobrevive al reload; el login lo lee y lo elimina (ver LoginComponent)
    sessionStorage.setItem('mensajeLogin', 'Ha salido de sesión');

    // Ir al formulario de login y recargar para limpiar todo el estado de la sesión
    this.router.navigate(['/login']).then(() => window.location.reload());
  }

}

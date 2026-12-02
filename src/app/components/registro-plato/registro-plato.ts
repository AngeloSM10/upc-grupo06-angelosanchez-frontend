import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Plato } from '../../models/plato';
import { PlatoService } from '../../services/plato-service';
import { MenuComponent } from "../../menu/menu.component";

@Component({
  selector: 'app-registro-plato',
  standalone: true,
  imports: [CommonModule, FormsModule, MenuComponent],
  templateUrl: './registro-plato.html',
  styleUrls: ['./registro-plato.css']
})
export class RegistroPlato {
  
  plato: Plato = {
    nombre: '',
    categoria: '',
    descripcion: '',
    precio: 0,
    tiempo: 0,
    fechaIncorporacion: new Date(),
    nivelPicante: ''
  };

  mensajeExito: string = '';
  mensajeError: string = '';

  constructor(private platoService: PlatoService) {}

  registrar(form: NgForm) {
    if (form.invalid) return;

    this.platoService.registrarPlato(this.plato).subscribe({
      next: (response) => {
        this.mensajeExito = response.mensaje;
        this.mensajeError = '';
        console.log('Objeto guardado:', response.data);
        
        // 3. Neteja i reinicia l'estat lògic del formulari correctament
        form.resetForm({
          tiempo: 0,
          nivelPicante: ''
        });
      },
      error: (error) => {
        console.error('Error al registrar:', error);
        this.mensajeError = 'Ocurrió un error al registrar el plato.';
        this.mensajeExito = '';
      }
    });
  }

  limpiarFormulario() {
    this.plato = {
      nombre: '',
      categoria: '',
      descripcion: '',
      precio: 0,
      tiempo: 0,
      fechaIncorporacion: new Date(),
      nivelPicante: ''
    };
  }
}


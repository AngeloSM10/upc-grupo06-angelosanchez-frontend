import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { UtilService } from '../../services/util-service';
import { ReservaService } from '../../services/reserva-service';
import { EstadoReservaCombo, MesaCombo, Reserva, UsuarioCombo } from '../../models/reserva';

interface ReservaFormControls {
  usuario: FormControl<number | null>;
  mesa: FormControl<number | null>;
  estado: FormControl<number | null>;
  fecha: FormControl<string>;
  personas: FormControl<number | null>;
}

// La fecha/hora de la reserva no puede estar en el pasado
function fechaNoPasada(control: AbstractControl): ValidationErrors | null {
  const v = control.value as string;
  if (!v) return null;
  return new Date(v).getTime() < Date.now() ? { fechaPasada: true } : null;
}

@Component({
  selector: 'app-registro-reserva',
  imports: [
    CommonModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatToolbarModule,
    MenuComponent
  ],
  templateUrl: './registro-reserva.html',
  styleUrl: './registro-reserva.css',
})
export class RegistroReserva implements OnInit {

  private readonly utilService = inject(UtilService);
  private readonly reservaService = inject(ReservaService);

  forms!: FormGroup<ReservaFormControls>;
  guardando = signal(false);

  lstUsuarios = signal<UsuarioCombo[]>([]);
  lstMesas = signal<MesaCombo[]>([]);
  lstEstados = signal<EstadoReservaCombo[]>([]);

  ngOnInit(): void {
    this.forms = new FormGroup<ReservaFormControls>({
      usuario: new FormControl<number | null>(null, { validators: [Validators.required] }),
      mesa: new FormControl<number | null>(null, { validators: [Validators.required] }),
      estado: new FormControl<number | null>(null, { validators: [Validators.required] }),
      fecha: new FormControl('', { nonNullable: true, validators: [Validators.required, fechaNoPasada] }),
      personas: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(1), Validators.max(20)],
      }),
    });

    this.utilService.listaUsuarios().subscribe({ next: (r) => this.lstUsuarios.set(r) });
    this.utilService.listaMesas().subscribe({ next: (r) => this.lstMesas.set(r) });
    this.utilService.listaEstadoReserva().subscribe({
      next: (r) => {
        this.lstEstados.set(r);
        // Por defecto una reserva nueva queda "Reservada"
        const reservada = r.find(e => e.descripcion?.toLowerCase() === 'reservada');
        if (reservada) this.forms.controls.estado.setValue(reservada.idDataCatalogo);
      },
    });
  }

  enviar(): void {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }
    const raw = this.forms.getRawValue();

    // datetime-local entrega "yyyy-MM-ddTHH:mm"; el backend espera "yyyy-MM-ddTHH:mm:ss"
    const fecha = raw.fecha.length === 16 ? raw.fecha + ':00' : raw.fecha;

    const datos: Reserva = {
      usuario: { idUsuario: raw.usuario as number },
      mesa: { idMesa: raw.mesa as number },
      estadoReserva: { idDataCatalogo: raw.estado as number },
      fechaReserva: fecha,
      numeroPersonas: raw.personas as number,
    };

    this.guardando.set(true);
    this.reservaService.registraReserva(datos)
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: (resp) => {
          Swal.fire({
            title: 'UPC : Mensajes',
            text: `Reserva N° ${resp?.idReserva ?? ''} registrada correctamente`,
            icon: 'success',
          });
          this.limpiar();
        },
        error: () => Swal.fire('Error', 'No se pudo registrar la reserva.', 'error'),
      });
  }

  limpiar(): void {
    const estado = this.forms.controls.estado.value;   // se conserva el estado por defecto
    this.forms.reset({ usuario: null, mesa: null, estado, fecha: '', personas: null });
  }
}

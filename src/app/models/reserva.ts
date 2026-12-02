// Combos (los devuelve /api/util/...)
export interface UsuarioCombo {
  idUsuario: number;
  nombreCompleto: string;
  dni?: string;
  correo?: string;
}

export interface MesaCombo {
  idMesa: number;
  numeroMesa: string;
  capacidad?: number;
  ubicacion?: string;
}

export interface EstadoReservaCombo {
  idDataCatalogo: number;
  descripcion: string;
}

// Reserva tal como llega de /url/reserva
export interface Reserva {
  idReserva?: number;
  usuario: { idUsuario: number; nombreCompleto?: string };
  mesa: { idMesa: number; numeroMesa?: string };
  estadoReserva: { idDataCatalogo: number; descripcion?: string };
  fechaReserva: string;        // yyyy-MM-dd'T'HH:mm:ss
  numeroPersonas: number;
}

// Fila de los gráficos: /url/reserva/grafico/{estado|mesa|mes}
export interface ReservaGrafico {
  etiqueta: string;
  cantidad: number;
  personas: number;
}

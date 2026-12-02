import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'registroReserva', renderMode: RenderMode.Client },
  { path: 'consultaReserva', renderMode: RenderMode.Client },
  { path: 'reporteReserva', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender }
];
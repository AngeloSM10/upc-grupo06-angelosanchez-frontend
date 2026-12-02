import { RenderMode, ServerRoute } from '@angular/ssr';

// Sin prerender: las pantallas consumen la API y se renderizan en el navegador.
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
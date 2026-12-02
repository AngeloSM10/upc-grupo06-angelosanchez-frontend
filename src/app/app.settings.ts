import { isDevMode } from '@angular/core';

const BACKEND_LOCAL = 'http://localhost:8091';
const BACKEND_RENDER = 'https://upc-grupo06-angelosanchez-backend.onrender.com'; // <-- CAMBIAR por tu URL de Render

const BASE = isDevMode() ? BACKEND_LOCAL : BACKEND_RENDER;

export class AppSettings {
    public static API_ENDPOINT = BASE + '/api';   // combos, login
    public static URL_ENDPOINT = BASE + '/url';   // CRUD Grupo 06
}
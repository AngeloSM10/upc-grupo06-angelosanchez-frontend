/** Lo que se envía al backend: usuario + ids de roles (tabla usuario_has_rol). */
export interface UsuarioRegistro {

    nombres: string;
    apellidos: string;
    dni: string;
    login: string;
    password: string;
    correo: string;
    fechaNacimiento: string;   // formato yyyy-MM-dd
    direccion: string;
    idRoles: number[];
}


/** Datos del usuario logeado (sesión + datos completos del backend, si están disponibles). */
export interface UsuarioPerfil {

    idUsuario?: number;
    nombres?: string;
    apellidos?: string;
    nombreCompleto?: string;
    dni?: string;
    login?: string;
    correo?: string;
    fechaNacimiento?: string;   // yyyy-MM-dd
    direccion?: string;
    roles: string[];
}

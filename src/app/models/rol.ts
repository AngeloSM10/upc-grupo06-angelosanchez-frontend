export interface Rol {

    idRol?: number;
    nombre: string;
    estado: string;    // "1" = Activo, "0" = Inactivo
}

/** Lo que se envía al backend: rol + ids de opciones (tabla rol_has_opcion). */
export interface RolRegistro {

    nombre: string;
    estado: string;
    idOpciones: number[];
}

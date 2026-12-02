import { Datacatalogo } from "./datacatalogo";
import { Pais } from "./pais";

export interface Proveedor {
    idProveedor?: number;
    nombre: string;
    dni: string;
    fechaRegistro: Date;
    estado: number;
    tipo: Datacatalogo;
    pais: Pais;
}

import { Categoria } from "./categoria";


export interface Producto {

    idProducto?: number;
    nombre: string;
    precio: number;
    stock: number;
    categoria: Categoria;

}

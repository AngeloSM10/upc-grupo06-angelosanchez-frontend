/** Producto tal como lo devuelve el backend (GET /producto). */
export class ProductoCompra {
    idProducto ?: number;
    nombre ?: string;
    precio ?: number;
    stock ?: number;
}

/** Una línea de la compra que se envía al backend. */
export class CompraLineaRequest {
    idProducto ?: number;
    cantidad ?: number;
}

/** Cuerpo del POST /compra. */
export class CompraRequest {
    idProveedor ?: number;
    idUsuario ?: number;
    simularError ?: boolean;
    detalle ?: CompraLineaRequest[];
}

/** Línea de una compra ya registrada. */
export class CompraLineaResponse {
    producto ?: string;
    cantidad ?: number;
    precioUnitario ?: number;
    subtotal ?: number;
    stockActual ?: number;
}

/** Compra ya registrada (respuesta del backend). */
export class CompraResponse {
    idCompra ?: number;
    fechaCompra ?: string;
    proveedor ?: string;
    usuario ?: string;
    total ?: number;
    detalle ?: CompraLineaResponse[];
}

import { Routes } from '@angular/router';
import { RegistroPlato } from './components/registro-plato/registro-plato';
import { RegistroPlatoMaterial } from './components/registro-plato-material/registro-plato-material';
import { RegistroProducto } from './components/registro-producto/registro-producto';
import { RegistroDocente } from './components/registro-docente/registro-docente';
import { ListaRevista } from './components/lista-revista/lista-revista';
import { ListaRevistaMaterial } from './components/lista-revista-material/lista-revista-material';
import { ConsultaDinamicaProveedor } from './components/consulta-dinamica-proveedor/consulta-dinamica-proveedor';
import { LoginComponent } from './auth/login.component';
import { RegistroOpcion } from './components/registro-opcion/registro-opcion';
import { RegistroRol } from './components/registro-rol/registro-rol';
import { RegistroUsuario } from './components/registro-usuario/registro-usuario';
import { CrudProveedor } from './components/crud-proveedor/crud-proveedor';
import { TransaccionCompras } from './components/transaccion-compras/transaccion-compras';
import { ReporteProveedorTabla } from './components/reporte-proveedor-tabla/reporte-proveedor-tabla';
import { ReporteProveedor } from './components/reporte-proveedor/reporte-proveedor';
import { RegistroReserva } from './components/registro-reserva/registro-reserva';
import { ConsultaReserva } from './components/consulta-reserva/consulta-reserva';
import { ReporteReserva } from './components/reporte-reserva/reporte-reserva';


export const routes: Routes = [

      //login
    { path: '', component: LoginComponent },
    { path: 'login', component: LoginComponent },

    //--Tabla primaria
    { path: 'registroPlatoBoostrap', component: RegistroPlato },
    { path: 'registroPlatoMaterial', component: RegistroPlatoMaterial },
    
    //Registrar dos tablas relacionadas
    { path: 'registroProducto', component: RegistroProducto },

    //Registrar dos tablas relacionadas con Ubigeo
    { path: 'registroDocente', component: RegistroDocente },
 
    //Listados
    { path: 'listaRevistaV1', component: ListaRevista },
    { path: 'listaRevistaV2', component: ListaRevistaMaterial },

    //Consultas
    { path: 'consultaProveedor', component: ConsultaDinamicaProveedor },

    //Seguridad: opcion / rol + rol_has_opcion / usuario + usuario_has_rol
    { path: 'registroOpcion', component: RegistroOpcion },
    { path: 'registroRol', component: RegistroRol },
    { path: 'registroUsuario', component: RegistroUsuario },

    //CRUD
    { path: 'crudProveedor', component: CrudProveedor },

    //Transacciones
    { path: 'transaccionCompras', component: TransaccionCompras },


    //Reporte graficos
    //npm install ng2-charts chart.js
    //npm ls ng2-charts chart.js
    { path: 'reporteProveedor', component: ReporteProveedor },
      
    //Reporte de exportacion de datos (PDF, Excel)
    //npm install jspdf jspdf-autotable xlsx  
    //npm ls jspdf jspdf-autotable xlsx
    { path: 'reporteProveedorTabla', component: ReporteProveedorTabla },

    { path: 'registroReserva', component: RegistroReserva },
    { path: 'consultaReserva', component: ConsultaReserva },
    { path: 'reporteReserva', component: ReporteReserva },
];

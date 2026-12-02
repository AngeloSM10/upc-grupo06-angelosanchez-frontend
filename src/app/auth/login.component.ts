import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'
import { AuthService } from '../security/auth.service';
import { LoginUsuario } from '../security/login-usuario';
import { TokenService } from '../security/token.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MenuComponent } from '../menu/menu.component';
import { UsuarioPerfil } from '../models/usuario';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
  CommonModule,
  ReactiveFormsModule,
  FormsModule,
  MenuComponent
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  isLogged = false;
  isLoginFail = false;
  cargando = false;
  verPassword = false;
  loginUsuario: LoginUsuario = {};
  roles: string[] = [];
  errMsj!: string;
  perfil: UsuarioPerfil | null = null;

  constructor(
    private tokenService: TokenService,
    private authService: AuthService,
    private router: Router
  ) {

   }

  ngOnInit() {

    // Mensaje dejado por el menú al cerrar sesión
    if (typeof window !== 'undefined') {
      const msg = window.sessionStorage.getItem('mensajeLogin');
      if (msg) {
        window.sessionStorage.removeItem('mensajeLogin');
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'info',
          title: msg,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true
        });
      }
    }

    if (this.tokenService.getToken()) {
        this.isLogged = true;
        this.isLoginFail = false;
        this.roles = this.tokenService.getAuthorities();
        this.cargarPerfil();
   }

  }

  /** Arma el perfil solo con los datos (claims) del token JWT. */
  cargarPerfil(): void {
    const p = this.tokenService.getPayload() ?? {};
    console.log("cargarPerfil() >> claims del token >>> " + JSON.stringify(p));

    // Devuelve el primer claim que exista, aceptando varios nombres posibles
    const pick = (...keys: string[]): any => {
      for (const k of keys) {
        if (p[k] !== undefined && p[k] !== null && p[k] !== '') return p[k];
      }
      return undefined;
    };

    // La fecha puede venir como yyyy-MM-dd o como milisegundos
    let fechaNac = pick('fechaNacimiento', 'fecha_nacimiento', 'fecNacimiento', 'fechaNac');
    if (typeof fechaNac === 'number') {
      fechaNac = new Date(fechaNac).toISOString().substring(0, 10);
    }

    const id = this.tokenService.getUserId() ?? pick('idUsuario', 'id');

    this.perfil = {
      idUsuario: id ? Number(id) : undefined,
      login: this.tokenService.getUserName() ?? pick('login', 'sub'),
      nombreCompleto: this.tokenService.getUserNameComplete() ?? pick('nombreCompleto'),
      nombres: pick('nombres', 'nombre'),
      apellidos: pick('apellidos', 'apellido'),
      dni: pick('dni', 'documento'),
      correo: pick('correo', 'email'),
      fechaNacimiento: fechaNac,
      direccion: pick('direccion', 'address'),
      roles: this.tokenService.getAuthorities()
    };
  }

  iniciales(): string {
    const nombre = (this.perfil?.nombreCompleto || this.perfil?.login || '?').trim();
    return nombre.split(/\s+/).slice(0, 2).map(x => x.charAt(0).toUpperCase()).join('');
  }

  // yyyy-MM-dd -> dd/MM/yyyy (sin pasar por Date para evitar desfase de zona horaria)
  fecha(f?: string): string {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(f ?? '');
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (f || '');
  }

  onLogin(): void {
    this.cargando = true;
    this.authService.login(this.loginUsuario).subscribe(
      (data:any) => {
          this.isLogged = true;

          console.log("onLogin() >> data >>> " + JSON.stringify(data));
          // Primero se guarda el token y luego se decodifica en UTF-8 (atob rompe tildes y ñ)
          this.tokenService.setToken(data.token);
          const payload = this.tokenService.getPayload();
          console.log("onLogin() >> payload >>> " + JSON.stringify(payload));

          this.tokenService.setUserName(payload.login);
          this.tokenService.setUserNameComplete(payload.nombreCompleto)
          this.tokenService.setAuthorities(payload.roles);
          this.tokenService.setUserId(payload.idUsuario);
          this.tokenService.setOpciones(payload.opciones);

          this.roles = this.tokenService.getAuthorities();
          this.cargarPerfil();

          console.log("onLogin() >> token >>> " +  this.tokenService.getToken());
          console.log("onLogin() >> setUserName >>> " +  this.tokenService.getUserName());
          console.log("onLogin() >> setUserNameComplete >>> " +  this.tokenService.getUserNameComplete());
          console.log("onLogin() >> idUsuario >>> " +  this.tokenService.getUserId());
          console.log("onLogin() >> roles >>> " +  this.tokenService.getAuthorities());
          console.log("onLogin() >> opciones >>> INICIO >> " );
          this.tokenService.getOpciones().forEach(obj => {
            console.log(" >> onLogin() >> " +  obj.nombre ); 
          });
          console.log("onLogin() >> opciones >>> FIN >> " );

          // La app es zoneless: sin esto la pantalla no se redibuja tras el login, y
          // router.navigate(['/']) no hace nada porque '/' ya es la ruta del login.
          // Recargar muestra el perfil y reconstruye el menú con las opciones del token.
          this.cargando = false;
          window.location.reload();
      },
      (err:any) => {
          this.cargando = false;
          this.isLogged = false;
          this.errMsj = err.message;
          console.log(err);
          if (err.status == 401){
    
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: "Usuario no Autorizado",
              })

          }
      }
    );
  }

}

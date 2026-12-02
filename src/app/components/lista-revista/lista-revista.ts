import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RevistaService } from '../../services/revista-service';
import { Revista } from '../../models/revista';
import { MenuComponent } from "../../menu/menu.component";

@Component({
  selector: 'app-lista-revista',
  imports: [MenuComponent, DatePipe],
  templateUrl: './lista-revista.html',
  styleUrl: './lista-revista.css',
})
export class ListaRevista implements OnInit{

  
   lstRevistas = signal<Revista[]>([]);
  private readonly revistaService = inject(RevistaService);

  ngOnInit(): void {
      this.revistaService.listaRevista().subscribe(
         {
            next: (response:any) => {
                 this.lstRevistas.set(response);
                console.log(">> this.lstRevistas >>",this.lstRevistas);
            }
          }
      );

  }
}

import { Component, inject } from '@angular/core';
import { RevistaService } from '../../services/revista-service';
import { CommonModule } from '@angular/common';
import { MatToolbar } from '@angular/material/toolbar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Revista } from '../../models/revista';
import { MenuComponent } from "../../menu/menu.component";

@Component({
  selector: 'app-lista-revista-material',
  imports: [CommonModule, MatToolbar, MatTableModule, MenuComponent],
  templateUrl: './lista-revista-material.html',
  styleUrl: './lista-revista-material.css',
})
export class ListaRevistaMaterial {

  
    dataSource = new MatTableDataSource<Revista>([]);
    private readonly revistaService = inject(RevistaService);
  displayedColumns: string[] = ['idRevista', 'nombre', 'pais', 'tipoRevista', 'estado', 'fechacreacion'];
    ngOnInit(): void {
        this.revistaService.listaRevista().subscribe(
           {
              next: (response:any) => {
                  this.dataSource.data = response;
                  
              }
            }
        );
  
    }
}

import { ChangeDetectorRef, Component } from '@angular/core';
import { ClientService } from '../../services/client-service';
import { FormsModule, NgModel } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-suivre-reclamation',
  templateUrl: './suivre-reclamation.html',
  styleUrls: ['./suivre-reclamation.css'],
  imports :[CommonModule , FormsModule]
})

export class SuivreReclamation {

  reference: string = '';

  reclamation: any = null;

  errorMessage: string = '';

  loading: boolean = false;

  constructor(
    private clientService: ClientService ,
    private cdr: ChangeDetectorRef
  ) {}

  // Recherche d'une réclamation par référence
  rechercher() {

    this.errorMessage = '';
    this.reclamation = null;

    this.loading = true;

    this.cdr.detectChanges();

    // Vérification de la référence
    if (!this.reference) {

      this.errorMessage = "Veuillez entrer une référence.";

      this.loading = false;

      this.cdr.detectChanges();

      return;
    }

    this.clientService.getReclamation(this.reference)
      .subscribe({

        next: (data: any) => {

          this.reclamation = data;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: () => {

          this.errorMessage = "Réclamation introuvable.";

          this.loading = false;

          this.cdr.detectChanges();
        }
      });
  }

  // Gestion des styles des statuts
  getStatusClass(status: string) {

    switch(status){

      case 'ASSIGNE':
        return 'badge bg-warning text-dark';

      case 'EN_COUR':
        return 'badge bg-secondary';

      case 'RESOLUT':
        return 'badge bg-success';

      case 'REJETE':
        return 'badge bg-danger';

      default:
        return 'badge bg-secondary';
    }
  }
}
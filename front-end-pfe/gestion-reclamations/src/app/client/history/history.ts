import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ClientService } from '../../services/client-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History implements OnInit {

  reclamations: any[] = [];
  filteredReclamations: any[] = [];

  searchTerm: string = '';
  selectedSort: string = 'date_creation';

  loading: boolean = false;

  showEditModal: boolean = false;
  selectedReclamation: any = null;

  constructor(
    private service: ClientService ,
    private cdr : ChangeDetectorRef
  ) {}

  // Initialisation et rafraîchissement de l'historique
  ngOnInit() {

    this.loadHistory();

    this.service.refreshHistory$.subscribe(() => {
      this.loadHistory();
    });
  }

  // Chargement de l'historique des réclamations
  loadHistory() {

    const numeroStr = localStorage.getItem("numero");

    if (!numeroStr) {
      console.warn("Le numéro est vide, l'appel API risque d'échouer.");
      return;
    }

    const numero = parseInt(numeroStr, 10);

    this.loading = true;
    this.cdr.detectChanges();

    this.service.getHistory(numero).subscribe({

      next: (data: any) => {

        this.reclamations = data;
        this.applyFilters();

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: () => this.loading = false
    });
  }

  // Application de la recherche et du tri
  applyFilters() {

    let results = this.reclamations.filter(rec => 
      rec.reference.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      rec.nature.toLowerCase().includes(this.searchTerm.toLowerCase())
    );

    results.sort((a, b) => {

      if (this.selectedSort === 'reference') {

        return a.reference.localeCompare(b.reference);

      } else {

        return new Date(b.date_creation).getTime() - new Date(a.date_creation).getTime();
      }
    });

    this.filteredReclamations = results;
  }

  // Suppression d'une réclamation
  deleteReclamation(reference: string){

    const swalWithBootstrapButtons = Swal.mixin({

      customClass: {
        confirmButton: "btn btn-success ms-2",
        cancelButton: "btn btn-danger"
      },

      buttonsStyling: false
    });

    swalWithBootstrapButtons.fire({

      title: "Êtes-vous sûr ?",
      text: "Vous allez supprimer definitivement cette réclamation.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "suprimer",
      cancelButtonText: "Annuler",
      reverseButtons: true

    }).then((result) => {
       
      if (result.isConfirmed) {

        this.service.deleteReclamation(reference).subscribe({

          next: () => {

            this.reclamations = this.reclamations.filter(r => r.reference !== reference);

            this.applyFilters();
            this.cdr.detectChanges();
          },

          error: (err) => {
            console.error("Erreur suppression :", err);
          }

        });
      }
    });
  }

  // Gestion du style des statuts
  getStatusClass(status: string) {

    switch(status) {

      case 'ASSIGNE':
        return 'badge bg-warning text-dark';

      case 'EN_COUR':
        return 'badge bg-secondary';

      case 'CLOTURE':
        return 'badge bg-success';

      case 'REJETE':
        return 'badge bg-danger';

      default:
        return 'badge bg-secondary';
    }
  }

  // Ouverture du modal de modification
  openEditModal(reclamation: any) {

    this.selectedReclamation = JSON.parse(JSON.stringify(reclamation));
    this.showEditModal = true;

  }

  // Fermeture du modal
  closeModal() { 

    this.showEditModal = false;
    this.selectedReclamation = null;

  }

  // Sauvegarde des modifications d'une réclamation
  saveReclamation() {

    if (!this.selectedReclamation) return;

    const rec={
      reference: this.selectedReclamation.reference,
      description: this.selectedReclamation.description,
      num_mobile: this.selectedReclamation.num_mobile
    }

    this.service.updateReclamation(this.selectedReclamation.reference,rec).subscribe({

      next: (updatedRec: any) => {

        // Mise à jour locale de la liste
        const index = this.reclamations.findIndex(
          r => r.reference === updatedRec.reference
        );

        if (index !== -1) {

          this.reclamations[index] = {
            ...this.reclamations[index],
            ...updatedRec
          };

          this.applyFilters();
        }

        this.closeModal();
        this.cdr.detectChanges();
      },

      error: (err) => console.error("Erreur update:", err)

    });
  }
}
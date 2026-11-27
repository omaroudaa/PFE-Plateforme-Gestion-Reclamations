import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink , Router } from '@angular/router';
import { ClientService } from '../../services/client-service';

@Component({
  selector: 'app-default',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './default.html',
  styleUrl: './default.css',
})
export class Default implements OnInit {

  numero!: number;
  
  // Objet contenant les statistiques des réclamations
  stats = {
    total: 0,
    enCours: 0,
    cloturees: 0,
    assigne: 0,
    autre:0
  };

  // Variables utilisées pour le graphique donut
  pEncours: number = 0;
  pCloturees: number = 0;
  pAssigne:number=0;

  constructor(
    private service: ClientService,
    private cdr: ChangeDetectorRef,
    private router:Router
  ) {}

  fullName : string = '';

  // Initialisation des données
  ngOnInit() {

    const storedNumero = localStorage.getItem("numero");

    if (storedNumero) {

      this.numero = Number(storedNumero);
      this.loadStats();

    }

    this.getClient();
  }

  // Récupération des informations du client
  getClient(){

    this.service.getProfile(this.numero).subscribe({

      next: (res: any) => {

        this.fullName = res.nom + ' ' + res.prenom;
        this.cdr.detectChanges();

      },

      error: (err) => {
        console.error("Erreur API:", err);
      }

    });
  }

  // Chargement des statistiques des réclamations
  loadStats() {

    this.service.getStats(this.numero).subscribe({

      next: (data: string[]) => {

        if (!data || data.length === 0) return;

        let countEnCours = 0;
        let countCloture = 0;
        let countAssigne = 0;
        let countAutre = 0;

        // Comptage des statuts des réclamations
        data.forEach(s => {

          if (s === "EN_COUR" || s === "EN_COURS") { 
            countEnCours++;
          }

          else if (s === "CLOTURE") {
            countCloture++;
          }

          else if (s === "ASSIGNE") {
            countAssigne++;
          }

          else {
            countAutre++;
          }

        });

        // Mise à jour des statistiques
        this.stats = {
          total: data.length,
          enCours: countEnCours,
          cloturees: countCloture,
          assigne: countAssigne,
          autre: countAutre
        };

        // Calcul des pourcentages du graphique donut
        if (this.stats.total > 0) {

          this.pAssigne = (this.stats.assigne / this.stats.total) * 100;
          this.pEncours = (this.stats.enCours / this.stats.total) * 100;
          this.pCloturees = (this.stats.cloturees / this.stats.total) * 100;

        }

        this.cdr.detectChanges();

      },

      error: (err) => console.error(err)

    });
  } 
}
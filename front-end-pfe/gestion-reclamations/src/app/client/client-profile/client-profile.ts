import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClientService } from '../../services/client-service';

@Component({
  selector: 'app-ClientProfile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client-profile.html',
  styleUrls: ['./client-profile.css']
})
export class ClientProfile implements OnInit {

  client: any = {};
  selectedClient: any = null;
  showEditModal = false;

  constructor(
    private service: ClientService ,
    private cdr :ChangeDetectorRef
  ) {}

  // Initialisation du profil client
  ngOnInit(): void {
    this.loadProfile();
  }

  // Chargement des informations du client
  loadProfile() {

    const numerostr = localStorage.getItem("numero");

    if(!numerostr) return;

    const numero = parseInt(numerostr,10);

    this.service.getProfile(numero).subscribe({

      next:(data:any)=>{

        this.client = data;
        this.cdr.detectChanges();
        
      },

      error:(err)=>{
        console.error(err);
      }

    });

  }

  // Ouverture du modal de modification
  openEditModal(){

    this.selectedClient = {...this.client};
    this.showEditModal = true;

  }

  // Fermeture du modal
  closeModal(){

    this.showEditModal = false;
    this.selectedClient = null;

  }

  // Sauvegarde des modifications du profil
  saveProfile(){

    const body = {
      nom: this.selectedClient.nom,
      prenom: this.selectedClient.prenom,
      email: this.selectedClient.email,
      adresse: this.selectedClient.adresse,
      age: this.selectedClient.age
    };

    this.service.updateProfile(this.client.numero, body)
      .subscribe({

        next:(res:any)=>{

          this.client = {...this.client , ...body};
          this.closeModal();
          this.cdr.detectChanges();

        },

        error:(err)=>console.error(err)

      });

  }

}
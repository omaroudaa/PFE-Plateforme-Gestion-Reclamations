import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClientService } from '../../services/client-service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reclamation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reclamation-form.html',
  styleUrls: ['./reclamation-form.css'],
})

export class ReclamationForm {

  loading = false;
  submitted = false;

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private data:ClientService
  ) {

    // Initialisation du formulaire de réclamation
    this.form = this.fb.group({

      numeroConcerne: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[79][0-9]{7}$/)
        ]
      ],

      numeroMobile: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[0-9]{8}$/)
        ]
      ],

      description: [
        '',
        [
          Validators.required,
          Validators.minLength(10)
        ]
      ],

    });
  }

  // Accès rapide aux champs du formulaire
  get f() {
    return this.form.controls as any;
  }

  // Réinitialisation du formulaire
  reset() {

    this.submitted = false;
    this.form.reset();

  }

  // Annulation et retour à l'accueil
  cancel() {
    this.router.navigateByUrl('/client-home');
  }

  // Objet envoyé au backend
  rec={
    num_concerne:'',
    num_mobile:'',
    description:''
  }

  // Envoi de la réclamation
  submit() {

    this.submitted = true;

    if (this.form.invalid) return;

    this.loading = true;

    this.data.reclamate(this.rec).subscribe({

      next: () => {

        this.data.notifyHistoryUpdate();

      },

      error: (err) => {

        // Affichage du message d'erreur backend
        const message =
          err?.error?.message ||
          err?.error ||
          'Une erreur est survenue';
        
        Swal.fire({
          icon: 'error',
          title: 'Réclamation rejetée',
          text: message,
          confirmButtonColor: '#9300e2',
          confirmButtonText: 'OK'
        });
      }
    });

    this.reset();

    // Affichage du chargement avant redirection
    let timerInterval: any;

    Swal.fire({

      title: "Votre réclamation est en cours d'envoie",

      html: "Veuillez patienter, vous serez redirigé dans <b></b> secondes.",

      timer: 10000,

      timerProgressBar: true,

      didOpen: () => {

        Swal.showLoading();

        const timer = Swal.getPopup()?.querySelector("b");

        timerInterval = setInterval(() => {

          if (timer) {
            timer.textContent = `${Swal.getTimerLeft()}`;
          }

        }, 100);
      },

      willClose: () => {
        clearInterval(timerInterval);
      }

    }).then(() => {

      this.router.navigateByUrl('/client-home/history');

    });
  }
}
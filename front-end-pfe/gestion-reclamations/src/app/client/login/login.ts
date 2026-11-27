import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-login',
  imports: [FormsModule , CommonModule , RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})

export class Login {

  numero!:Number;

  errorMsg = '';
  showPassword = false;

  // Afficher/Masquer le mot de passe
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // Objet contenant les données du client
  client ={
    numero: "",
  }

  constructor(
    private data:AuthService ,
    private router: Router ,
    private cdr: ChangeDetectorRef
  ){}

  // Fonction de connexion du client
  login() {

    this.errorMsg = '';

    this.data.login(this.client).subscribe({

      next: (res) => {

        localStorage.setItem('numero', this.client.numero);

        this.router.navigateByUrl('/otp').then(ok => {
        })

      },

      error: (err) => {

        console.error('ERROR EXECUTE', err);

        this.errorMsg = err?.error || 'Une erreur est survenue';
      }

    });
  }

}
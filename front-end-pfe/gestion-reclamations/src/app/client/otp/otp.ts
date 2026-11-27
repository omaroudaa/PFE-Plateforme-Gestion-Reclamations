import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../services/auth-service';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-otp',
  standalone: true,
  templateUrl: './otp.html',
  styleUrls: ['./otp.css'],
  imports: [CommonModule, FormsModule, RouterModule]
})

export class VerifyOtpComponent implements OnInit, OnDestroy {

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  otp = '';
  numero!: number;

  timeLeft = 45;
  timerInterval: any;

  errorMsg = '';
  successMsg = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // Initialisation du composant OTP
  ngOnInit(): void {

    const savedNumero = localStorage.getItem('numero');

    if (!savedNumero) {

      this.router.navigateByUrl('/login');
      return;

    }

    this.numero = +savedNumero;

    this.startTimer();

    // Focus automatique sur le premier input
    setTimeout(() => {
      this.otpInputs?.first?.nativeElement.focus();
    });
  }

  // Démarrage du compteur OTP
  startTimer(): void {

    clearInterval(this.timerInterval);

    this.timeLeft = 45;

    this.timerInterval = setInterval(() => {

      if (this.timeLeft > 0) {

        this.timeLeft--;

      } else {

        clearInterval(this.timerInterval);

      }

      this.cdr.detectChanges();

    }, 1000);
  }

  // Retourner le caractère OTP à une position donnée
  getOtpChar(index: number): string {
    return this.otp[index] || '';
  }

  // Vérifier si le code OTP est complet
  isOtpComplete(): boolean {
    return this.otp.length === 6;
  }

  // Gestion de la saisie OTP
  onOtpInput(event: Event, index: number): void {

    const input = event.target as HTMLInputElement;

    const value = input.value.replace(/\D/g, '');

    if (!value) {

      this.setOtpChar(index, '');
      return;

    }

    const digit = value[0];

    this.setOtpChar(index, digit);

    // Passage automatique au champ suivant
    if (index < 5) {
      this.focusInput(index + 1);
    }
  }

  // Gestion des touches clavier OTP
  onOtpKeyDown(event: KeyboardEvent, index: number): void {

    if (event.key === 'Backspace') {

      event.preventDefault();

      if (this.getOtpChar(index)) {

        this.setOtpChar(index, '');

      } else if (index > 0) {

        this.setOtpChar(index - 1, '');
        this.focusInput(index - 1);

      }

      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {

      event.preventDefault();
      this.focusInput(index - 1);

      return;
    }

    if (event.key === 'ArrowRight' && index < 5) {

      event.preventDefault();
      this.focusInput(index + 1);

      return;
    }

    const allowedKeys = ['Tab', 'Shift', 'Control', 'Meta'];

    if (!/^\d$/.test(event.key) && !allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  // Gestion du collage du code OTP
  onOtpPaste(event: ClipboardEvent): void {

    event.preventDefault();

    const pasted = event.clipboardData?.getData('text')?.replace(/\D/g, '') || '';

    if (!pasted) return;

    this.otp = pasted.slice(0, 6);

    this.cdr.detectChanges();

    const index = Math.min(this.otp.length, 6) - 1;

    if (index >= 0) {
      this.focusInput(index);
    }
  }

  // Mise à jour d'un caractère OTP
  setOtpChar(index: number, char: string): void {

    const arr = this.otp.split('');

    while (arr.length < 6) {
      arr.push('');
    }

    arr[index] = char;

    this.otp = arr.join('').replace(/\s/g, '').slice(0, 6);

    this.cdr.detectChanges();
  }

  // Focus sur un champ OTP
  focusInput(index: number): void {

    const input = this.otpInputs.toArray()[index]?.nativeElement;

    if (input) {

      input.focus();
      input.select();

    }
  }

  // Renvoi d'un nouveau code OTP
  resendOtp(): void {

    this.errorMsg = '';
    this.successMsg = '';

    this.authService.login({ numero: this.numero }).subscribe({

      next: () => {

        this.successMsg = 'Un nouveau code a été envoyé avec succès.';

        this.otp = '';

        this.startTimer();

        setTimeout(() => {
          this.focusInput(0);
        });
      },

      error: (err) => {

        this.errorMsg =
          err?.error?.message ||
          err?.error ||
          'Impossible de renvoyer le code OTP.';

        this.cdr.detectChanges();
      }
    });
  }

  // Vérification du code OTP
  verifyOtp(): void {

    this.errorMsg = '';
    this.successMsg = '';

    if (!this.isOtpComplete()) {

      this.errorMsg = 'Veuillez saisir les 6 chiffres du code.';

      return;
    }

    this.authService.verifyotp({
      numero: this.numero,
      otp: this.otp
    }).subscribe({

      next: (res: any) => {

        if (!res?.token) {

          this.errorMsg = 'Code OTP invalide ou expiré.';

          this.cdr.detectChanges();

          return;
        }

        // Affichage du message de succès
        Swal.fire({
          position: "center",
          icon: "success",
          title: "Bienvenue sur votre espace Privé",
          showConfirmButton: false,
          timer: 1500
        });

        localStorage.setItem('token', res.token);

        this.router.navigateByUrl('/client-home');
      },

      error: (err) => {

        this.errorMsg =
          err?.error?.message ||
          err?.error ||
          'Code OTP invalide ou expiré.';

        this.cdr.detectChanges();
      }

    });
  }

  // Nettoyage du timer à la destruction du composant
  ngOnDestroy(): void {
    clearInterval(this.timerInterval);
  }
}
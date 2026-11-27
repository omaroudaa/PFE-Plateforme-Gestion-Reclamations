import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { AuthService } from '../../services/auth-service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-otp-ag',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './otp-ag.html',
  styleUrl: './otp-ag.css',
})
export class OtpAg implements OnInit, OnDestroy {

  // ── Références aux 6 inputs OTP pour la navigation et le focus
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  // ── Code OTP saisi (chaîne de 0 à 6 chiffres)
  otp = '';

  // ── Email de l'agent récupéré depuis le localStorage
  email!: string;

  // ── Compte à rebours en secondes avant expiration du code
  timeLeft = 45;

  // ── Référence à l'intervalle du timer pour pouvoir le stopper
  timerInterval: any;

  // ── Messages d'erreur et de succès affichés dans le template
  errorMsg  = '';
  successMsg = '';

  // ── Injection du service auth, du routeur et du détecteur de changements
  constructor(private authService: AuthService, private router: Router, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : vérifier l'email, démarrer le timer et focus le premier input
  ngOnInit(): void {
    const savedEmail = localStorage.getItem('email');

    // Rediriger vers le login si aucun email n'est trouvé en session
    if (!savedEmail) {
      this.router.navigateByUrl('/login');
      return;
    }

    this.email = savedEmail;
    this.startTimer();

    // Focus automatique sur le premier champ OTP après rendu du DOM
    setTimeout(() => {
      this.otpInputs?.first?.nativeElement.focus();
    });
  }

  // ── Démarrer ou redémarrer le compte à rebours de 45 secondes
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

  // ── Retourner le caractère à la position donnée dans le code OTP
  getOtpChar(index: number): string {
    return this.otp[index] || '';
  }

  // ── Vérifier si les 6 chiffres ont été saisis
  isOtpComplete(): boolean {
    return this.otp.length === 6;
  }

  // ── Gérer la saisie dans un champ OTP : filtrer les non-chiffres et avancer au suivant
  onOtpInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');

    if (!value) {
      this.setOtpChar(index, '');
      return;
    }

    // Ne retenir que le premier chiffre et passer au champ suivant
    const digit = value[0];
    this.setOtpChar(index, digit);
    if (index < 5) {
      this.focusInput(index + 1);
    }
  }

  // ── Gérer les touches spéciales : Backspace, flèches gauche/droite, blocage non-chiffres
  onOtpKeyDown(event: KeyboardEvent, index: number): void {

    // Backspace : effacer le chiffre courant ou reculer au précédent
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

    // Flèche gauche : reculer d'un champ
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusInput(index - 1);
      return;
    }

    // Flèche droite : avancer d'un champ
    if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault();
      this.focusInput(index + 1);
      return;
    }

    // Bloquer toute touche qui n'est ni un chiffre ni une touche de contrôle autorisée
    const allowedKeys = ['Tab', 'Shift', 'Control', 'Meta'];
    if (!/^\d$/.test(event.key) && !allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  // ── Gérer le collage : extraire les chiffres et remplir les 6 cases d'un coup
  onOtpPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text')?.replace(/\D/g, '') || '';
    if (!pasted) return;

    // Tronquer à 6 chiffres et focus sur la dernière case remplie
    this.otp = pasted.slice(0, 6);
    this.cdr.detectChanges();
    const index = Math.min(this.otp.length, 6) - 1;
    if (index >= 0) this.focusInput(index);
  }

  // ── Mettre à jour un caractère dans le code OTP à la position donnée
  // Le tableau interne est toujours maintenu à 6 emplacements
  setOtpChar(index: number, char: string): void {
    const arr = this.otp.split('');
    while (arr.length < 6) arr.push('');
    arr[index] = char;
    this.otp = arr.join('').replace(/\s/g, '').slice(0, 6);
    this.cdr.detectChanges();
  }

  // ── Donner le focus à un champ OTP et sélectionner son contenu
  focusInput(index: number): void {
    const input = this.otpInputs.toArray()[index]?.nativeElement;
    if (input) {
      input.focus();
      input.select();
    }
  }

  // ── Renvoyer un nouveau code OTP, vider le champ et redémarrer le timer
  resendOtp(): void {
    this.errorMsg  = '';
    this.successMsg = '';

    this.authService.sendAgentOtp({ email: this.email }).subscribe({
      next: () => {
        this.successMsg = 'Un nouveau code a été envoyé avec succès.';
        this.otp = '';
        this.startTimer();
        // Focus automatique sur le premier champ après renvoi
        setTimeout(() => this.focusInput(0));
      },
      error: (err) => {
        this.errorMsg = err?.error?.message || err?.error || 'Impossible de renvoyer le code OTP.';
        this.cdr.detectChanges();
      }
    });
  }

  // ── Vérifier le code OTP saisi et rediriger vers l'espace agent si valide
  verifyAgentOtp(): void {
    this.errorMsg  = '';
    this.successMsg = '';

    // Bloquer la soumission si le code est incomplet
    if (!this.isOtpComplete()) {
      this.errorMsg = 'Veuillez saisir les 6 chiffres du code.';
      return;
    }

    this.authService.verifyAgentOtp({ email: this.email, otp: this.otp }).subscribe({
      next: (res: any) => {
        // Rejeter silencieusement si le token est absent de la réponse
        if (!res?.token) {
          this.errorMsg = 'Code OTP invalide ou expiré.';
          this.cdr.detectChanges();
          return;
        }

        Swal.fire({
          position: "center", icon: "success",
          title: "Bienvenue sur votre espace Privé",
          showConfirmButton: false, timer: 1500
        });

        // Stocker le token, l'email et le type d'agent puis naviguer
        localStorage.setItem('token',     res.token);
        localStorage.setItem('email',     this.email);
        localStorage.setItem('agentType', this.authService.getAgentType() ?? '');
        this.router.navigateByUrl('/agent-home');
      },
      error: (err) => {
        this.errorMsg = err?.error?.message || err?.error || 'Code OTP invalide ou expiré.';
        this.cdr.detectChanges();
      }
    });
  }

  // ── Nettoyer le timer à la destruction du composant pour éviter les fuites mémoire
  ngOnDestroy(): void {
    clearInterval(this.timerInterval);
  }
}
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth-service';
import Swal from 'sweetalert2';
import * as faceapi from 'face-api.js';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-admn',
  templateUrl: './login-admn.html',
  styleUrls: ['./login-admn.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule]
})

export class LoginAdmn implements OnInit {

  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;

  user = { email: "", password: "" };

  errorMsg = '';

  showPassword = false;

  showCamera = false;

  detectionTimeout: any;

  maxDetectionTime = 15000;

  referenceDescriptor: Float32Array | null = null;

  constructor(
    private data: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  // Initialisation et chargement des modèles FaceAPI
  async ngOnInit() {

    const MODEL_URL = "assets/models";

    // Chargement des modèles de reconnaissance faciale
    await Promise.all([

      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)

    ]);

    // Chargement de l'image de référence admin
    const refImg = await faceapi.fetchImage('images/refrence.png');

    const detection = await faceapi
      .detectSingleFace(refImg, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (detection) {
      this.referenceDescriptor = detection.descriptor;
    }
  }

  // Afficher/Masquer le mot de passe
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // Authentification utilisateur
  connect() {

    this.errorMsg = '';

    this.data.connect(this.user).subscribe({

      next: async (res: any) => {

        if (!res) {

          this.errorMsg = "Identifiants invalides";

          return;
        }

        // Vérification du rôle utilisateur
        const role = res.role;

        // Authentification admin par reconnaissance faciale
        if (role === 'ADMIN') {

          this.showCamera = true;

          this.cdr.detectChanges();

          this.startCamera();

          localStorage.setItem("email",this.user.email);
        }

        // Authentification agent via OTP
        else if (role === 'AGENT') {

          try {

            this.data.sendAgentOtp({ email: this.user.email }).subscribe({

              next :() =>{

                localStorage.setItem("email",this.user.email);

                this.router.navigateByUrl('/otpAg').then(ok =>{});
              }
            }); 

          } catch (err: any) {

            Swal.fire({
              icon: 'error',
              title: 'OTP invalide ou erreur',
              text: err?.error || ''
            });
          }
        }

        else {

          this.errorMsg = "Rôle inconnu";

        }
      },

      error: (err) => {

        this.errorMsg = err?.error || 'Identifiants invalides';

        this.cdr.detectChanges();
      }
    });
  }

  // Démarrage de la caméra
  async startCamera() {

    try {

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true
      });

      const videoEl = this.videoRef.nativeElement;

      videoEl.srcObject = stream;

      // Capture du visage après 4 secondes
      setTimeout(() => this.captureFace(), 4000);

      // Timeout maximum de détection
      this.detectionTimeout = setTimeout(() => {

        Swal.fire(
          "Échec",
          "Aucun visage détecté après 15 secondes",
          "error"
        );

        this.stopCamera();

        this.showCamera = false;

        this.router.navigateByUrl('/loginadmn');

        this.cdr.detectChanges();

      }, this.maxDetectionTime);

    } catch (err) {

      Swal.fire(
        "Erreur",
        "Impossible d'accéder à la webcam",
        "error"
      );
    }
  }

  // Capture et vérification du visage
  async captureFace() {

    const videoEl = this.videoRef?.nativeElement;

    if (!videoEl || !this.referenceDescriptor) return;

    const detection = await faceapi
      .detectSingleFace(videoEl, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) return;

    // Calcul de distance entre les visages
    const distance = faceapi.euclideanDistance(
      detection.descriptor,
      this.referenceDescriptor
    );

    // Vérification du seuil de similarité
    if (distance < 0.6) {

      this.data.AdminGetToken({email : this.user.email}).subscribe({

        next :(res : any) =>{

          localStorage.setItem("token",res.token);

          Swal.fire({
            icon: "success",
            title: "Authentification réussie",
            showConfirmButton: false,
            timer: 1500
          });

          this.stopCamera();

          this.router.navigateByUrl('/admin-home');
        }
      })
      
    } else {

      Swal.fire({
        icon: "error",
        title: "Visage non reconnu"
      });

      this.stopCamera();
    }
  }

  // Arrêt de la caméra
  stopCamera() {

    const videoEl = this.videoRef?.nativeElement;

    if (videoEl && videoEl.srcObject) {

      const stream = videoEl.srcObject as MediaStream;

      stream.getTracks().forEach(track => track.stop());

      videoEl.srcObject = null;
    }

    clearTimeout(this.detectionTimeout);
  }

}
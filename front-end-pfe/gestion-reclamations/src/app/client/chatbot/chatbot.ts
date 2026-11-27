import { ChangeDetectorRef, Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../services/client-service';
import { ElementRef, ViewChild } from '@angular/core';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.css'],
  imports: [CommonModule, FormsModule]
})
export class Chatbot implements OnInit {

  msg: string = '';
  messages: { sender: string, text: string }[] = [];

  @ViewChild('chatBody') chatBody!: ElementRef;
  @Output() close = new EventEmitter<void>();

  constructor(private service: ClientService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.messages = [{
      sender: 'bot',
      text: "Bonjour 👋, je suis TT Assistant. Comment puis-je vous aider aujourd'hui ?"
    }];
  }

  scrollToBottom() {
    setTimeout(() => {
      const el = this.chatBody?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 100);
  }

  autoResize(textarea: HTMLTextAreaElement) {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  chat() {
  if (!this.msg.trim()) return;

  const userMessage = this.msg;
  this.messages.push({ sender: 'user', text: userMessage });
  this.msg = '';
  this.scrollToBottom();

  //  afficher "patientez" uniquement si c'est une confirmation
  const motsOui = ["oui", "yes", "ok", "ouais", "confirme", "correct", "exact", "d'accord", "dacord", "affirmatif"];
  const isConfirmation = motsOui.some(mot => userMessage.toLowerCase().includes(mot));

  if (isConfirmation) {
    this.messages.push({ sender: 'bot', text: '⏳ Veuillez patienter, votre réclamation est en cours d\'envoi...' });
    this.scrollToBottom();
  }

  this.service.chat(userMessage).subscribe({
    next: (res) => {
      //  si "patientez" affiché → remplacer, sinon → ajouter
      if (isConfirmation) {
        this.messages[this.messages.length - 1] = { sender: 'bot', text: res.reply };
      } else {
        this.messages.push({ sender: 'bot', text: res.reply });
      }
      this.cdr.detectChanges();
      this.scrollToBottom();
    },
    error: () => {
      if (isConfirmation) {
        this.messages[this.messages.length - 1] = { sender: 'bot', text: 'Erreur serveur ❌' };
      } else {
        this.messages.push({ sender: 'bot', text: 'Erreur serveur ❌' });
      }
      this.cdr.detectChanges();
      this.scrollToBottom();
    }
  });
}

  closeSession() {
    this.service.reset().subscribe({
      next: () => {
        this.messages = [];
        this.msg = '';
        this.close.emit();
      },
      error: () => {
        this.messages = [];
        this.msg = '';
        this.close.emit();
      }
    });
  }
}
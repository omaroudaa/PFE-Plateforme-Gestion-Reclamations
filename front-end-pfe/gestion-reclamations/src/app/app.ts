import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Default } from './client/default/default';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('gestion-reclamations');
}

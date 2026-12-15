import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-layout-publico',
  styleUrl: './layout-publico.css',
  templateUrl: './layout-publico.html',
})
export class LayoutPublico {
  linkWhatsapp = 'https://wa.me/' + environment.whatsapp;
  anio = new Date().getFullYear();
}

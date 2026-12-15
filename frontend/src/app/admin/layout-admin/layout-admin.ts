import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-layout-admin',
  styleUrl: './layout-admin.css',
  templateUrl: './layout-admin.html',
})
export class LayoutAdmin {
  authService = inject(AuthService);
  menuAbierto = false;

  // soloAdmin: opciones que el vendedor no puede ver
  opciones = [
    { ruta: 'dashboard', texto: 'Dashboard', icono: 'bi-speedometer2', soloAdmin: false },
    { ruta: 'ventas', texto: 'Ventas', icono: 'bi-cart-check', soloAdmin: false },
    { ruta: 'clientes', texto: 'Clientes', icono: 'bi-people', soloAdmin: false },
    { ruta: 'pedidos', texto: 'Pedidos a proveedor', icono: 'bi-truck', soloAdmin: false },
    { ruta: 'inventario', texto: 'Inventario', icono: 'bi-box-seam', soloAdmin: false },
    { ruta: 'productos', texto: 'Productos', icono: 'bi-box-seam', soloAdmin: true },
    { ruta: 'categorias', texto: 'Categorías', icono: 'bi-tags', soloAdmin: true },
    { ruta: 'reportes', texto: 'Reportes', icono: 'bi-bar-chart', soloAdmin: true },
    { ruta: 'usuarios', texto: 'Usuarios', icono: 'bi-person-gear', soloAdmin: true }
  ];

  get opcionesVisibles() {
    return this.opciones.filter(o => !o.soloAdmin || this.authService.esAdmin());
  }

  cerrarSesion() {
    this.authService.logout();
  }
}

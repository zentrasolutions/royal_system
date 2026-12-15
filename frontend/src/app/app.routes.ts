import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

import { LayoutPublico } from './publico/layout-publico/layout-publico';
import { Inicio } from './publico/inicio/inicio';
import { Catalogo } from './publico/catalogo/catalogo';
import { DetalleProducto } from './publico/detalle-producto/detalle-producto';
import { Login } from './login/login';

import { LayoutAdmin } from './admin/layout-admin/layout-admin';
import { Dashboard } from './admin/dashboard/dashboard';
import { Productos } from './admin/productos/productos';
import { Categorias } from './admin/categorias/categorias';
import { Inventario } from './admin/inventario/inventario';
import { Ventas } from './admin/ventas/ventas';
import { NuevaVenta } from './admin/nueva-venta/nueva-venta';
import { Pedidos } from './admin/pedidos/pedidos';
import { Clientes } from './admin/clientes/clientes';
import { Reportes } from './admin/reportes/reportes';
import { Usuarios } from './admin/usuarios/usuarios';

export const routes: Routes = [
  // Tienda pública
  {
    path: '',
    component: LayoutPublico,
    children: [
      { path: '', component: Inicio },
      { path: 'catalogo', component: Catalogo },
      { path: 'producto/:id', component: DetalleProducto }
    ]
  },

  { path: 'login', component: Login },

  // Panel administrativo (requiere login)
  {
    path: 'admin',
    component: LayoutAdmin,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'ventas', component: Ventas },
      { path: 'ventas/nueva', component: NuevaVenta },
      { path: 'pedidos', component: Pedidos },
      { path: 'clientes', component: Clientes },
      { path: 'inventario', component: Inventario },
      { path: 'productos', component: Productos, canActivate: [adminGuard] },
      { path: 'categorias', component: Categorias, canActivate: [adminGuard] },
      { path: 'reportes', component: Reportes, canActivate: [adminGuard] },
      { path: 'usuarios', component: Usuarios, canActivate: [adminGuard] }
    ]
  },

  { path: '**', redirectTo: '' }
];

import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { ProductsComponent } from './products.component';
import { ProductDetailsComponent } from './product-details.component';
import { CartComponent } from './cart.component';
import { NotFoundComponent } from './not-found.component';
import { LoginComponent } from './login.component';
// TODO: import AdminGuard and ProductResolver once you wire them up

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    pathMatch: 'full',
    title: 'Welcome'
  },
  {
    path: 'products',
    component: ProductsComponent,
    title: 'Products'
  },
  {
    path: 'products/:id',
    component: ProductDetailsComponent,
    // TODO: wire up the ProductResolver so navigation waits for data
    title: 'Product Details'
  },
  {
    path: 'cart',
    component: CartComponent,
    title: 'Cart'
  },
  {
    path: 'login',
    component: LoginComponent,
    title: 'Login'
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
    // TODO: protect this route with AdminGuard using canMatch (prevents bundle download)
  },
  {
    path: '**',
    component: NotFoundComponent,
    title: 'Not Found'
  }
];

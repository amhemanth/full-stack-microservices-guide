import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { ProductsComponent } from './products.component';
import { ProductDetailsComponent } from './product-details.component';
import { CartComponent } from './cart.component';
import { NotFoundComponent } from './not-found.component';
import { LoginComponent } from './login.component';
import { ProductResolver } from './product.resolver';
import { AdminGuard } from './admin.guard';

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
    resolve: { product: ProductResolver },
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
    canMatch: [AdminGuard],
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES)
  },
  {
    path: '**',
    component: NotFoundComponent,
    title: 'Not Found'
  }
];

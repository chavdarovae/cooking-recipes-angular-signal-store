import { Routes } from '@angular/router';
import { AboutComponent } from './features/about/about.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'about',
        pathMatch: 'full',
    },
    {
        path: 'about',
        component: AboutComponent,
    },
    {
        path: 'users',
        loadChildren: () =>
            import('./features/users/users.routes').then((r) => r.USER_ROUTES),
    },
    {
        path: 'recipes',
        loadChildren: () =>
            import('./features/recipes/recipes.routes').then(
                (r) => r.RECIPE_ROUTES,
            ),
    },
    {
        path: '404',
        loadComponent: () =>
            import('./features/page-not-found/page-not-found.component').then(
                (c) => c.PageNotFoundComponent,
            ),
    },
    {
        path: '**',
        redirectTo: '/404',
        pathMatch: 'full',
    },
];

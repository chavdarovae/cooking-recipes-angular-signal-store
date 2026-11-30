import {
    Component,
    inject,
    ChangeDetectionStrategy,
    OnInit,
} from '@angular/core';
import { InputFieldComponent, PaginationComponent } from '@app/ui';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecipeCardComponent } from '../../ui/recipe-card/recipe-card.component';
import { RecipeListStore } from './recipe-list.store';
import { AuthStore } from '@app/data-access/store/auth.store';

@Component({
    selector: 'rcp-recipe-list',
    templateUrl: './recipe-list.component.html',
    styleUrl: './recipe-list.component.scss',
    imports: [
        RecipeCardComponent,
        InputFieldComponent,
        PaginationComponent,
        RouterLink,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [NgForm, RecipeListStore],
})
export class RecipeListComponent implements OnInit {
    // services
    protected authStore = inject(AuthStore);
    private router = inject(Router);
    private recipeListStore = inject(RecipeListStore);
    private activatedRoute = inject(ActivatedRoute);

    constructor() {}

    ngOnInit(): void {
        this.recipeListStore.subscribeToRouteChanges(
            this.activatedRoute.queryParamMap,
        );
        this.recipeListStore.loadRecipeList(this.recipeListStore.query());
    }

    protected onSearchStringChange(search: string) {
        this.router.navigate([], {
            queryParams: { search, page: 1 },
            queryParamsHandling: 'merge', // keeps existing params
        });
    }

    protected onPagingChange(paging: { page: number; pageSize: number }) {
        this.router.navigate([], {
            queryParams: paging,
            queryParamsHandling: 'merge', // keeps existing params
        });
    }
}

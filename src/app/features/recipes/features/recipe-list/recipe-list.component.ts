import { AuthService } from '@app/data-access';
import {
    Component,
    inject,
    ChangeDetectionStrategy,
    OnInit,
} from '@angular/core';
import { InputFieldComponent, PaginationComponent } from '@app/ui';
import { NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RecipeCardComponent } from '../../ui/recipe-card/recipe-card.component';
import { RecipeListStore } from '../../data-access/recipe.store';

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
    protected authService = inject(AuthService);
    private router = inject(Router);
    private store = inject(RecipeListStore);

    constructor() {}

    ngOnInit(): void {
        this.store.recipesRes$.subscribe();
        this.store.activatedRoute$.subscribe();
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

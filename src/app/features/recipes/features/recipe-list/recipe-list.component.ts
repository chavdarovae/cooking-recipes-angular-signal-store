import { RecipeService } from './../../data-access/recipe.service';
import {
    Component,
    inject,
    ChangeDetectionStrategy,
    Signal,
    computed,
    effect,
} from '@angular/core';
import { InputFieldComponent, PaginationComponent } from '@app/ui';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { RecipeCardComponent } from '../../ui/recipe-card/recipe-card.component';
import { AuthStore } from '@app/data-access/store/auth.store';
import { PaginationService } from '@app/data-access';
import { RecipeQuery } from '../../utils/recipe.models';
import { IGenericListRes, IMetaDataListRes } from '@app/utils';
import { IRecipeRes } from '../../utils/recipe.interface';
import { patchState, signalState } from '@ngrx/signals';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, map, switchMap, tap } from 'rxjs';
import { AsyncPipe } from '@angular/common';

interface RecipeListState {
    recipeRes: IGenericListRes<IRecipeRes>;
    error: string | null;
    isLoading: boolean;
    queryParams: ParamMap | undefined;
}

const initialState: RecipeListState = {
    recipeRes: {
        data: [] as IRecipeRes[],
        metaData: {} as IMetaDataListRes,
    },
    error: null,
    isLoading: false,
    queryParams: undefined,
};

@Component({
    selector: 'rcp-recipe-list',
    templateUrl: './recipe-list.component.html',
    styleUrl: './recipe-list.component.scss',
    imports: [
        RecipeCardComponent,
        InputFieldComponent,
        PaginationComponent,
        RouterLink,
        AsyncPipe,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [NgForm],
})
export class RecipeListComponent {
    // services
    protected authStore = inject(AuthStore);
    private recipeService = inject(RecipeService);
    private paginationService = inject(PaginationService<RecipeQuery>);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    // state
    protected state = signalState(initialState);

    // computed
    private readonly queryParams = toSignal(this.route.queryParamMap);
    protected query: Signal<RecipeQuery> = computed(() => {
        const qp = this.state.queryParams();
        return new RecipeQuery(
            qp?.get('search') ?? undefined,
            qp?.get('owner') ?? undefined,
            qp?.get('page') ?? undefined,
            qp?.get('pageSize') ?? undefined,
            qp?.get('sort') ?? undefined,
        );
    });

    protected recipeList$ = toObservable(this.query).pipe(
        tap((query: RecipeQuery) => {
            patchState(this.state, { error: null, isLoading: true });
            this.paginationService.persistMetaData(query);
        }),
        switchMap((query: RecipeQuery) => this.getAllRecipes(query)),
    );

    constructor() {
        this.paginationService.init('recipeListMetaData');
        effect(() => {
            patchState(this.state, { queryParams: this.queryParams() });
        });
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

    private getAllRecipes(query: RecipeQuery) {
        return this.recipeService.getAllRecipes(query).pipe(
            tap((recipeRes: IGenericListRes<IRecipeRes>) =>
                patchState(this.state, {
                    recipeRes,
                    error: null,
                    isLoading: false,
                }),
            ),
            map((recipeRes: IGenericListRes<IRecipeRes>) => recipeRes.data),
            catchError((err) => {
                patchState(this.state, {
                    error: err,
                    isLoading: false,
                });
                return EMPTY;
            }),
        );
    }
}

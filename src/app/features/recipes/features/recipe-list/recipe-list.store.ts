import {
    patchState,
    signalStore,
    withComputed,
    withMethods,
    withProps,
    withState,
} from '@ngrx/signals';
import {
    IRecipeRes,
    RecipesStateInterface,
} from '../../utils/recipe.interface';
import { IGenericListRes, IMetaDataListRes } from '@app/utils';
import { computed, inject } from '@angular/core';
import { RecipeQuery } from '../../utils/recipe.models';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { RecipeService } from '../../data-access/recipe.service';
import { PaginationService } from '@app/data-access';
import { toObservable } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, switchMap, tap } from 'rxjs';

export const RecipeListStore = signalStore(
    withState<RecipesStateInterface>({
        recipeRes: {
            data: [] as IRecipeRes[],
            metaData: {} as IMetaDataListRes,
        },
        error: null,
        isLoading: false,
        queryParams: undefined,
    }),
    withComputed((store) => ({
        query: computed(() => {
            const qp = store.queryParams();
            return new RecipeQuery(
                qp?.get('search') ?? undefined,
                qp?.get('owner') ?? undefined,
                qp?.get('page') ?? undefined,
                qp?.get('pageSize') ?? undefined,
                qp?.get('sort') ?? undefined,
            );
        }),
    })),
    withProps(
        (
            store,
            recipeService = inject(RecipeService),
            paginationService = inject(PaginationService),
            route = inject(ActivatedRoute),
        ) => ({
            recipesRes$: toObservable(store.query).pipe(
                tap((query) => {
                    patchState(store, { error: null, isLoading: true });
                    paginationService.setState(query);
                }),
                switchMap((query) => recipeService.getAll(query)),
                tap((recipeRes) =>
                    patchState(store, {
                        recipeRes,
                        error: null,
                        isLoading: false,
                    }),
                ),
                catchError((err) => {
                    patchState(store, {
                        error: err,
                        isLoading: false,
                    });
                    return EMPTY;
                }),
            ),
            activatedRoute$: route.queryParamMap.pipe(
                tap((queryParams) => patchState(store, { queryParams })),
            ),
        }),
    ),
    withMethods((store) => ({
        addRecipeRes(recipeRes: IGenericListRes<IRecipeRes>) {
            patchState(store, { recipeRes, error: null, isLoading: false });
        },
        addQueryParams(paramMap: ParamMap) {
            patchState(store, { queryParams: paramMap });
        },
    })),
);

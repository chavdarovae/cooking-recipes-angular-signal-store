import {
    patchState,
    signalStore,
    withComputed,
    withMethods,
    withState,
} from '@ngrx/signals';
import { IRecipeRes } from '../../utils/recipe.interface';
import { IGenericListRes, IMetaDataListRes } from '@app/utils';
import { computed, inject } from '@angular/core';
import { RecipeQuery } from '../../utils/recipe.models';
import { ParamMap } from '@angular/router';
import { RecipeService } from '../../data-access/recipe.service';
import { catchError, EMPTY, pipe, switchMap, tap } from 'rxjs';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { PaginationStore } from '@app/data-access/store/pagination.store';

interface RecipesStateInterface {
    recipeRes: IGenericListRes<IRecipeRes>;
    error: string | null;
    isLoading: boolean;
    queryParams: ParamMap | undefined;
}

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
    withMethods(
        (
            store,
            recipeService = inject(RecipeService),
            paginationStore = inject(PaginationStore),
        ) => ({
            loadRecipeList: rxMethod<RecipeQuery>(
                pipe(
                    tap((query) => {
                        patchState(store, { error: null, isLoading: true });
                        paginationStore.persisitMetaData(query);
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
            ),
            subscribeToRouteChanges: rxMethod<ParamMap>(
                pipe(tap((queryParams) => patchState(store, { queryParams }))),
            ),
        }),
    ),
);

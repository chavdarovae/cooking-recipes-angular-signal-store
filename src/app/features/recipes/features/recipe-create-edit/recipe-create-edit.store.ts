import { computed, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import {
    patchState,
    signalStore,
    withComputed,
    withMethods,
    withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import {
    catchError,
    EMPTY,
    exhaustMap,
    filter,
    pipe,
    switchMap,
    tap,
} from 'rxjs';
import { AlertService } from '@app/data-access';
import { RecipeService } from '../../data-access/recipe.service';
import { IRecipeRes } from '../../utils/recipe.interface';

interface IRecipeCreateEidtState {
    currRecipe: IRecipeRes | null;
    error: string | null;
    isLoading: boolean;
    isSaving: boolean;
}

export const RecipeCreateEidtStore = signalStore(
    withState<IRecipeCreateEidtState>({
        currRecipe: null,
        error: null,
        isLoading: false,
        isSaving: false,
    }),
    withComputed(({ currRecipe }) => ({
        recipeId: computed(() => currRecipe()?.id ?? null),
    })),
    withMethods(
        (
            store,
            recipeService = inject(RecipeService),
            router = inject(Router),
            alertService = inject(AlertService),
        ) => {
            return {
                loadRecipe: rxMethod<string>(
                    pipe(
                        tap(() =>
                            patchState(store, { isLoading: true, error: null }),
                        ),
                        switchMap((id) =>
                            recipeService.getRecipeById(id).pipe(
                                tap((recipe) =>
                                    patchState(store, {
                                        currRecipe: recipe,
                                        isLoading: false,
                                    }),
                                ),
                                catchError((err: HttpErrorResponse) => {
                                    patchState(store, {
                                        error:
                                            err.message ||
                                            'Failed to load recipe.',
                                        isLoading: false,
                                    });
                                    return EMPTY;
                                }),
                            ),
                        ),
                    ),
                ),
                createRecipe: rxMethod<void>(
                    pipe(
                        filter(
                            () =>
                                Boolean(!store.recipeId()) && !store.isSaving(),
                        ),
                        tap(() =>
                            patchState(store, { isSaving: true, error: null }),
                        ),
                        exhaustMap(() =>
                            recipeService.create(store.currRecipe()!).pipe(
                                tap((createdRecipe: IRecipeRes) => {
                                    patchState(store, {
                                        isSaving: false,
                                        ...(createdRecipe
                                            ? { currRecipe: createdRecipe }
                                            : {}),
                                    });
                                    alertService.showAlert({
                                        alert: 'The recipe was successfully created!',
                                        type: 'success',
                                    });
                                    void router.navigateByUrl('/recipes');
                                }),
                                catchError((err: HttpErrorResponse) => {
                                    const message =
                                        err.message ||
                                        'Failed to create recipe';
                                    alertService.showAlert({
                                        alert: message,
                                        type: 'danger',
                                    });
                                    patchState(store, {
                                        error: message,
                                        isSaving: false,
                                    });
                                    return EMPTY;
                                }),
                            ),
                        ),
                    ),
                ),
                updateRecipe: rxMethod<void>(
                    pipe(
                        filter(
                            () =>
                                Boolean(store.recipeId()) && !store.isSaving(),
                        ),
                        tap(() =>
                            patchState(store, { isSaving: true, error: null }),
                        ),
                        exhaustMap(() =>
                            recipeService
                                .update(store.recipeId()!, store.currRecipe()!)
                                .pipe(
                                    tap((updatedRecipe) => {
                                        patchState(store, {
                                            isSaving: false,
                                            ...(updatedRecipe
                                                ? { currRecipe: updatedRecipe }
                                                : {}),
                                        });
                                        alertService.showAlert({
                                            alert: 'The recipe was successfully updated!',
                                            type: 'success',
                                        });
                                    }),
                                    catchError((err: HttpErrorResponse) => {
                                        const message =
                                            err.message ||
                                            'Failed to update recipe.';
                                        alertService.showAlert({
                                            alert: message,
                                            type: 'danger',
                                        });
                                        patchState(store, {
                                            error: message,
                                            isSaving: false,
                                        });
                                        return EMPTY;
                                    }),
                                ),
                        ),
                    ),
                ),
            };
        },
    ),
);

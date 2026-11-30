import { computed, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import {
    patchState,
    signalStore,
    withComputed,
    withMethods,
    withProps,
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
import { toObservable } from '@angular/core/rxjs-interop';

interface RecipeDetailState {
    currRecipe: IRecipeRes | null;
    error: string | null;
    isLoading: boolean;
    isSaving: boolean;
    showModal: boolean;
    inputRecipeId: string | null;
}

export const RecipeDetailStore = signalStore(
    withState<RecipeDetailState>({
        currRecipe: null,
        error: null,
        isLoading: false,
        isSaving: false,
        showModal: false,
        inputRecipeId: null,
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
            const setModalOpen = (open: boolean) => {
                patchState(store, { showModal: open, error: null });
            };

            return {
                openDeleteModal() {
                    setModalOpen(true);
                },
                closeModal() {
                    setModalOpen(false);
                },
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
                deleteRecipe: rxMethod<void>(
                    pipe(
                        filter(
                            () =>
                                Boolean(store.recipeId()) && !store.isSaving(),
                        ),
                        tap(() =>
                            patchState(store, { isSaving: true, error: null }),
                        ),
                        exhaustMap(() =>
                            recipeService.delete(store.recipeId()!).pipe(
                                tap(() => {
                                    patchState(store, {
                                        isSaving: false,
                                        showModal: false,
                                        currRecipe: null,
                                    });
                                    alertService.showAlert({
                                        alert: 'The recipe was successfully deleted!',
                                        type: 'success',
                                    });
                                    void router.navigateByUrl('/recipes');
                                }),
                                catchError((err: HttpErrorResponse) => {
                                    const message =
                                        err.message ||
                                        'Failed to delete recipe';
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
                recommendRecipe: rxMethod<void>(
                    pipe(
                        filter(
                            () =>
                                Boolean(store.recipeId()) && !store.isSaving(),
                        ),
                        tap(() =>
                            patchState(store, { isSaving: true, error: null }),
                        ),
                        exhaustMap(() =>
                            recipeService.recommend(store.recipeId()!).pipe(
                                tap((updatedRecipe) => {
                                    patchState(store, {
                                        isSaving: false,
                                        ...(updatedRecipe
                                            ? { currRecipe: updatedRecipe }
                                            : {}),
                                    });
                                    alertService.showAlert({
                                        alert: 'The recipe was successfully recommended!',
                                        type: 'success',
                                    });
                                }),
                                catchError((err: HttpErrorResponse) => {
                                    const message =
                                        err.message ||
                                        'Failed to recommend recipe.';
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

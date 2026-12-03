import { AuthService } from '@app/data-access/services/auth.service';
import { inject } from '@angular/core';
import { IAccount } from '@app/utils';
import {
    patchState,
    signalStore,
    withHooks,
    withMethods,
    withProps,
    withState,
} from '@ngrx/signals';
import { catchError, EMPTY, pipe, switchMap, tap } from 'rxjs';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Router } from '@angular/router';
import { UserCreateEditModel } from '@app/features/users/utils/user.models';

interface AuthStoreState {
    currUser: IAccount | null | undefined;
}

const initialState: AuthStoreState = {
    currUser: undefined,
};

export const AuthStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withProps(() => ({ CURR_USER_STORAGE_KEY: 'rcpCurrUser' })),
    withMethods(
        (store, authService = inject(AuthService), router = inject(Router)) => {
            const setCurrUser = (user: IAccount | null) => {
                patchState(store, { currUser: user });
                if (user) {
                    localStorage.setItem(
                        store.CURR_USER_STORAGE_KEY,
                        JSON.stringify(user),
                    );
                } else {
                    localStorage.removeItem(store.CURR_USER_STORAGE_KEY);
                }
            };
            return {
                setCurrUser,
                getOwnAccount: rxMethod<void>(
                    pipe(
                        switchMap(() =>
                            authService.getOwnAccount().pipe(
                                tap((account: IAccount) =>
                                    setCurrUser(account),
                                ),
                                catchError(() => {
                                    setCurrUser(null);
                                    return EMPTY;
                                }),
                            ),
                        ),
                    ),
                ),
                register: rxMethod<IAccount>(
                    pipe(
                        switchMap((registerData: IAccount) =>
                            authService.register(registerData).pipe(
                                tap((account: IAccount) => {
                                    setCurrUser(account);
                                    router.navigateByUrl('/');
                                }),
                                catchError(() => EMPTY),
                            ),
                        ),
                    ),
                ),
                login: rxMethod<IAccount>(
                    pipe(
                        switchMap((loginData: IAccount) =>
                            authService.login(loginData).pipe(
                                tap((account: IAccount) => {
                                    setCurrUser(account);
                                    console.log(store.currUser());
                                    router.navigateByUrl('/');
                                }),
                                catchError(() => EMPTY),
                            ),
                        ),
                    ),
                ),
                logout: rxMethod<void>(
                    pipe(
                        switchMap(() =>
                            authService.logout().pipe(
                                tap(() => {
                                    setCurrUser(null);
                                    router.navigateByUrl('/');
                                }),
                                catchError(() => {
                                    setCurrUser(null);
                                    router.navigateByUrl('/');
                                    return EMPTY;
                                }),
                            ),
                        ),
                    ),
                ),
                updateOwnAccount: rxMethod<UserCreateEditModel>(
                    pipe(
                        switchMap((ownAccount: UserCreateEditModel) =>
                            authService.updateOwnAccount(ownAccount).pipe(
                                tap((account: IAccount) => {
                                    setCurrUser(account);
                                }),
                                catchError(() => EMPTY),
                            ),
                        ),
                    ),
                ),
            };
        },
    ),
    withHooks({
        onInit(store) {
            const rawUser = localStorage.getItem(store.CURR_USER_STORAGE_KEY);
            if (!rawUser) {
                return;
            }

            try {
                const storedCurrUser = JSON.parse(rawUser) as IAccount | null;
                store.setCurrUser(storedCurrUser);
            } catch {
                localStorage.removeItem(store.CURR_USER_STORAGE_KEY);
            }
        },
    }),
);

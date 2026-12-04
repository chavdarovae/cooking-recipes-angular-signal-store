import { AuthService } from '@app/data-access/core-services/auth.service';
import { computed, inject } from '@angular/core';
import {
    patchState,
    signalStore,
    withComputed,
    withHooks,
    withMethods,
    withProps,
    withState,
} from '@ngrx/signals';
import { catchError, EMPTY, pipe, switchMap, tap } from 'rxjs';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Router } from '@angular/router';
import { UserCreateEditModel } from '@app/features/users/utils/user.models';
import { IAccountCreate, IAccountRes, UserRolesEnum } from '@app/utils';
import { HttpErrorResponse } from '@angular/common/http';

interface AuthStoreState {
    currUser: IAccountRes | null | undefined;
    isBackendResponsive: boolean;
}

const initialState: AuthStoreState = {
    currUser: undefined,
    isBackendResponsive: false,
};

export const AuthStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withComputed((store) => ({
        isCurrUserGuest: computed(
            () => store.currUser()?.role === UserRolesEnum.GUEST,
        ),
    })),
    withProps(() => ({ CURR_USER_STORAGE_KEY: 'rcpCurrUser' })),
    withMethods(
        (store, authService = inject(AuthService), router = inject(Router)) => {
            const setCurrUser = (user: IAccountRes | null) => {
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
            const setIsBackendResponsive = (isResponsive: boolean) => {
                patchState(store, { isBackendResponsive: isResponsive });
            };
            const isCurrUserId = (id: string): boolean => {
                return store.currUser()?.id === id;
            };
            return {
                isCurrUserId,
                setCurrUser,
                setIsBackendResponsive,
                getOwnAccount: rxMethod<void>(
                    pipe(
                        switchMap(() =>
                            authService.getOwnAccount().pipe(
                                tap((account: IAccountRes) => {
                                    setCurrUser(account);
                                    setIsBackendResponsive(true);
                                }),
                                catchError((err: HttpErrorResponse) => {
                                    setCurrUser(null);
                                    if ([401, 403].includes(err.status)) {
                                        setIsBackendResponsive(true);
                                    }
                                    return EMPTY;
                                }),
                            ),
                        ),
                    ),
                ),
                register: rxMethod<IAccountCreate>(
                    pipe(
                        switchMap((registerData: IAccountCreate) =>
                            authService.register(registerData).pipe(
                                tap((account: IAccountRes) => {
                                    setCurrUser(account);
                                    router.navigateByUrl('/');
                                }),
                                catchError(() => EMPTY),
                            ),
                        ),
                    ),
                ),
                login: rxMethod<IAccountRes>(
                    pipe(
                        switchMap((loginData: IAccountRes) =>
                            authService.login(loginData).pipe(
                                tap((account: IAccountRes) => {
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
                                tap((account: IAccountRes) => {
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
                const storedCurrUser = JSON.parse(
                    rawUser,
                ) as IAccountRes | null;
                store.setCurrUser(storedCurrUser);
            } catch {
                localStorage.removeItem(store.CURR_USER_STORAGE_KEY);
            }
        },
    }),
);

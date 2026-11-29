import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { first, Observable, shareReplay, Subject, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { IAccount } from '@app/utils';
import { UserUpdateItem } from '@app/features/users/utils/user.models';
import { environment } from '../../../environments/environment.prod';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    // services
    private http = inject(HttpClient);

    // auxiliary varibles
    private readonly AUTH_BASE_URL = environment.backendUrl + '/api/users';

    constructor() {}

    register(registerData: IAccount): Observable<IAccount> {
        return this.http.post<IAccount>(
            this.AUTH_BASE_URL + '/register',
            registerData,
        );
    }

    login(loginData: IAccount): Observable<IAccount> {
        return this.http.post<IAccount>(
            this.AUTH_BASE_URL + '/login',
            loginData,
        );
    }

    logout(): Observable<any> {
        return this.http.get<IAccount>(this.AUTH_BASE_URL + '/logout');
    }

    getOwnAccount(): Observable<IAccount> {
        return this.http.get<IAccount>(this.AUTH_BASE_URL + '/ownAccount');
    }

    updateOwnAccount(ownAccount: UserUpdateItem): Observable<IAccount> {
        return this.http.put<IAccount>(
            this.AUTH_BASE_URL + '/ownAccount',
            ownAccount,
        );
    }
}

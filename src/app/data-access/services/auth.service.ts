import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IAccountCreate, IAccountLogin, IAccountRes } from '@app/utils';
import { environment } from '../../../environments/environment.prod';
import { UserCreateEditModel } from '@app/features/users/utils/user.models';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    // services
    private http = inject(HttpClient);

    // auxiliary varibles
    private readonly AUTH_BASE_URL = environment.backendUrl + '/api/users';

    constructor() {}

    register(registerData: IAccountCreate): Observable<IAccountRes> {
        return this.http.post<IAccountRes>(
            this.AUTH_BASE_URL + '/register',
            registerData,
        );
    }

    login(loginData: IAccountLogin): Observable<IAccountRes> {
        return this.http.post<IAccountRes>(
            this.AUTH_BASE_URL + '/login',
            loginData,
        );
    }

    logout(): Observable<any> {
        return this.http.get<any>(this.AUTH_BASE_URL + '/logout');
    }

    getOwnAccount(): Observable<IAccountRes> {
        return this.http.get<IAccountRes>(this.AUTH_BASE_URL + '/ownAccount');
    }

    updateOwnAccount(ownAccount: UserCreateEditModel): Observable<IAccountRes> {
        return this.http.put<IAccountRes>(
            this.AUTH_BASE_URL + '/ownAccount',
            ownAccount.toUpdateDTO(),
        );
    }
}

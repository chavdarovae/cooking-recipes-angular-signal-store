import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { first, Observable, shareReplay, Subject, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { IAccount, IGenericListRes, IMetaDataListRes } from '@app/utils';
import {
    UserCreateItem,
    UserQuery,
    UserUpdateItem,
} from '@app/features/users/utils/user.models';
import { environment } from '../../../../environments/environment.prod';
import { UtilService } from '@app/data-access/util-services/util.service';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    // auxiliary constants
    private readonly ACCOUNT_BASE_URL = environment.backendUrl + '/api/users';

    // services
    private http = inject(HttpClient);
    private utilService = inject(UtilService);

    // service state account list
    private relaodAccountsSubj: Subject<UserQuery> = new Subject();
    private accounts$: Observable<IGenericListRes<IAccount>> =
        this.relaodAccountsSubj.asObservable().pipe(
            switchMap((query: UserQuery) => this.getAllAccounts(query)),
            shareReplay(),
        );
    accountsSig = toSignal(this.accounts$, {
        initialValue: {
            data: [] as IAccount[],
            metaData: {} as IMetaDataListRes,
        },
    });

    relaodAccountList(query: UserQuery) {
        this.relaodAccountsSubj.next(query);
    }

    getAllAccounts(query: UserQuery): Observable<IGenericListRes<IAccount>> {
        const params =
            this.utilService.transformQueryIntoParams<UserQuery>(query);
        return this.http.get<IGenericListRes<IAccount>>(
            this.ACCOUNT_BASE_URL + '/accounts',
            { params },
        );
    }

    getAccount(userId: string): Observable<IAccount> {
        return this.http
            .get<IAccount>(this.ACCOUNT_BASE_URL + '/accounts/' + userId)
            .pipe(first());
    }

    createAccount(createDto: UserCreateItem): Observable<IAccount> {
        return this.http
            .post<IAccount>(this.ACCOUNT_BASE_URL + '/accounts', createDto)
            .pipe(first());
    }

    updateAccount(modifiedUser: UserUpdateItem): Observable<IAccount> {
        return this.http
            .put<IAccount>(
                this.ACCOUNT_BASE_URL + '/accounts/' + modifiedUser.id,
                modifiedUser,
            )
            .pipe(first());
    }

    deleteAccount(id: string): Observable<IAccount> {
        return this.http
            .delete<IAccount>(this.ACCOUNT_BASE_URL + '/accounts/' + id)
            .pipe(first());
    }
}

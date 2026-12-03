import { IUserUpdateDTO, IUserCreateDTO } from './../utils/user.interface';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IAccount, IGenericListRes } from '@app/utils';
import { UserQuery } from '@app/features/users/utils/user.models';
import { environment } from '../../../../environments/environment.prod';
import { UtilService } from '@app/data-access/util-services/util.service';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    // auxiliary constants
    private readonly ACCOUNT_BASE_URL =
        environment.backendUrl + '/api/users/accounts';

    // services
    private http = inject(HttpClient);
    private utilService = inject(UtilService);

    getAll(query: UserQuery): Observable<IGenericListRes<IAccount>> {
        const params =
            this.utilService.transformQueryIntoParams<UserQuery>(query);
        return this.http.get<IGenericListRes<IAccount>>(this.ACCOUNT_BASE_URL, {
            params,
        });
    }

    getById(userId: string): Observable<IAccount> {
        return this.http.get<IAccount>(this.ACCOUNT_BASE_URL + '/' + userId);
    }

    create(createDto: IUserCreateDTO): Observable<IAccount> {
        return this.http.post<IAccount>(this.ACCOUNT_BASE_URL, createDto);
    }

    update(userId: string, updateDto: IUserUpdateDTO): Observable<IAccount> {
        return this.http.put<IAccount>(
            this.ACCOUNT_BASE_URL + '/' + userId,
            updateDto,
        );
    }

    delete(userId: string): Observable<IAccount> {
        return this.http.delete<IAccount>(this.ACCOUNT_BASE_URL + '/' + userId);
    }
}

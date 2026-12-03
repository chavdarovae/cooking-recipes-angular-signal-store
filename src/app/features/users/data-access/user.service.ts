import { IUserUpdateDTO, IUserCreateDTO } from './../utils/user.interface';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IAccountRes, IGenericListRes } from '@app/utils';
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

    getAll(query: UserQuery): Observable<IGenericListRes<IAccountRes>> {
        const params =
            this.utilService.transformQueryIntoParams<UserQuery>(query);
        return this.http.get<IGenericListRes<IAccountRes>>(
            this.ACCOUNT_BASE_URL,
            {
                params,
            },
        );
    }

    getById(userId: string): Observable<IAccountRes> {
        return this.http.get<IAccountRes>(this.ACCOUNT_BASE_URL + '/' + userId);
    }

    create(createDto: IUserCreateDTO): Observable<IAccountRes> {
        return this.http.post<IAccountRes>(this.ACCOUNT_BASE_URL, createDto);
    }

    update(userId: string, updateDto: IUserUpdateDTO): Observable<IAccountRes> {
        return this.http.put<IAccountRes>(
            this.ACCOUNT_BASE_URL + '/' + userId,
            updateDto,
        );
    }

    delete(userId: string): Observable<IAccountRes> {
        return this.http.delete<IAccountRes>(
            this.ACCOUNT_BASE_URL + '/' + userId,
        );
    }
}

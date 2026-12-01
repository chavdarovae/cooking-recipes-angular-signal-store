import {
    Component,
    computed,
    inject,
    Signal,
    ChangeDetectionStrategy,
    effect,
} from '@angular/core';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import {
    InputFieldComponent,
    InputSelectComponent,
    PaginationComponent,
} from '@app/ui';
import { NgForm } from '@angular/forms';
import {
    IAccount,
    IGenericListRes,
    IMetaDataListRes,
    UserRolesEnum,
} from '@app/utils';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { UserCradComponent } from '../../ui/user-card/user-card.component';
import { UserQuery } from '../../utils/user.models';
import { UserService } from '../../data-access/user.service';
import { PaginationService } from '@app/data-access';
import { patchState, signalState } from '@ngrx/signals';
import { catchError, EMPTY, map, Observable, switchMap, tap } from 'rxjs';
import { AsyncPipe } from '@angular/common';

interface UserListState {
    userRes: IGenericListRes<IAccount>;
    error: string | null;
    isLoading: boolean;
    queryParams: ParamMap | undefined;
}

const initialState: UserListState = {
    userRes: {
        data: [] as IAccount[],
        metaData: {} as IMetaDataListRes,
    },
    error: null,
    isLoading: false,
    queryParams: undefined,
};

@Component({
    selector: 'rcp-user-list',
    templateUrl: './user-list.component.html',
    styleUrl: './user-list.component.scss',
    imports: [
        RouterLink,
        InputFieldComponent,
        InputSelectComponent,
        PaginationComponent,
        UserCradComponent,
        AsyncPipe,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [NgForm],
})
export class UserListComponent {
    // services
    private userService = inject(UserService);
    private paginationService = inject(PaginationService<UserQuery>);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    // state
    protected state = signalState(initialState);

    // computed
    private readonly queryParams = toSignal(this.route.queryParamMap);
    protected query: Signal<UserQuery> = computed(() => {
        const qp = this.state.queryParams();
        return new UserQuery(
            qp?.get('search') ?? undefined,
            qp?.get('role') ?? undefined,
            qp?.get('page') ?? undefined,
            qp?.get('pageSize') ?? undefined,
            qp?.get('sort') ?? undefined,
        );
    });
    protected userList$ = toObservable(this.query).pipe(
        tap((query: UserQuery) => {
            patchState(this.state, { error: null, isLoading: true });
            this.paginationService.persistMetaData(query);
        }),
        switchMap((query: UserQuery) => this.getAllAccounts(query)),
    );

    // auxiliary variables
    protected readonly userRolesEnum = UserRolesEnum;

    constructor() {
        this.paginationService.init('userListMetaData');
        effect(() => {
            patchState(this.state, { queryParams: this.queryParams() });
        });
    }

    protected onSearchChanged(search: string) {
        this.router.navigate([], {
            queryParams: { search, page: 1 },
            queryParamsHandling: 'merge', // keeps existing params
        });
    }

    protected onRoleChanged(role: string) {
        this.router.navigate([], {
            queryParams: { role, page: 1 },
            queryParamsHandling: 'merge',
        });
    }

    protected onPagingChange(paging: { page: number; pageSize: number }) {
        this.router.navigate([], {
            queryParams: paging,
            queryParamsHandling: 'merge',
        });
    }

    private getAllAccounts(query: UserQuery): Observable<IAccount[]> {
        return this.userService.getAllAccounts(query).pipe(
            tap((userRes: IGenericListRes<IAccount>) =>
                patchState(this.state, {
                    userRes,
                    error: null,
                    isLoading: false,
                }),
            ),
            map((userRes: IGenericListRes<IAccount>) => userRes.data),
            catchError((err) => {
                patchState(this.state, {
                    error: err,
                    isLoading: false,
                });
                return EMPTY;
            }),
        );
    }
}

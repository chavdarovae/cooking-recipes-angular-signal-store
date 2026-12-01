import { CommonModule } from '@angular/common';
import {
    Component,
    inject,
    Input,
    OnInit,
    ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
    catchError,
    distinctUntilChanged,
    EMPTY,
    exhaustMap,
    Observable,
    Subject,
    switchMap,
    tap,
} from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { InputFieldComponent, InputSelectComponent } from '@app/ui';
import { IAccount, IUserRes, UserRolesEnum } from '@app/utils';
import { AlertService, PaginationService } from '@app/data-access';
import {
    UserCreateItem,
    UserQuery,
    UserUpdateItem,
} from '../../utils/user.models';
import { UserService } from '../../data-access/user.service';

type UserInteractionType = 'update' | 'delete' | 'create';

@Component({
    selector: 'rcp-user-create-edit',
    templateUrl: './user-create-edit.component.html',
    styleUrl: './user-create-edit.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        InputFieldComponent,
        InputSelectComponent,
    ],
})
export class UserCreateEditComponent implements OnInit {
    // services
    private userService = inject(UserService);
    private alertService = inject(AlertService);
    private router = inject(Router);
    protected paginationService = inject(PaginationService<UserQuery>);

    // user interaction
    private readonly userIteractionSubj: Subject<UserInteractionType> =
        new Subject();
    protected userIteraction$!: Observable<IUserRes>;
    private currInteraction!: UserInteractionType;
    protected allowedInteraction!: UserInteractionType;

    // main entity
    protected user!: IUserRes | UserUpdateItem | UserCreateItem;

    // implicit input from routing
    @Input() id!: string;

    // auxiliary constants
    protected readonly userRolesEnum = UserRolesEnum;

    ngOnInit(): void {
        const stateUser = history.state?.['user'];
        if (stateUser) {
            this.user = new UserUpdateItem(stateUser);
            this.allowedInteraction = 'update';
        } else if (this.id === 'add-new-entity') {
            this.user = new UserCreateItem();
            this.allowedInteraction = 'create';
        }
        this.userIteraction$ = this.getUserInteraction();
    }

    protected isUpdateEntity(obj: any): obj is UserUpdateItem {
        return obj && obj.id;
    }

    protected isCreateEntity(obj: any): obj is UserCreateItem {
        return obj && !obj.id;
    }

    private getUserInteraction(): Observable<IAccount> {
        return this.userIteractionSubj.asObservable().pipe(
            exhaustMap((action) => {
                if (!this.user) {
                    return EMPTY;
                }
                this.currInteraction = action;

                return this.getRequest(action).pipe(
                    tap(() => {
                        this.router.navigateByUrl('/users');
                        this.alertService.showAlert({
                            alert: `The user was successfully ${this.currInteraction}d!`,
                            type: 'success',
                        });
                    }),
                    catchError((err: HttpErrorResponse) => {
                        console.error('User operation failed:', err);
                        this.alertService.showAlert({
                            alert: `Something went wrong and the user was successfully ${this.currInteraction}d!`,
                            type: 'danger',
                        });
                        return EMPTY;
                    }),
                );
            }),
        );
    }

    private getRequest(action: UserInteractionType): Observable<IAccount> {
        switch (action) {
            case 'create':
                return this.userService.createAccount(
                    this.user as UserCreateItem,
                );
            case 'update':
                return this.userService.updateAccount(
                    this.user as UserUpdateItem,
                );
            case 'delete':
                return this.userService.deleteAccount(this.id);
        }
    }
}

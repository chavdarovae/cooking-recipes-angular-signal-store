import { CommonModule } from '@angular/common';
import {
    Component,
    inject,
    Input,
    OnInit,
    ChangeDetectionStrategy,
    signal,
    computed,
    input,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { catchError, EMPTY, exhaustMap, Observable, Subject, tap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { InputFieldComponent, InputSelectComponent } from '@app/ui';
import { IAccountRes, UserRolesEnum } from '@app/utils';
import { AlertService, PaginationService } from '@app/data-access';
import { UserCreateEditModel, UserQuery } from '../../utils/user.models';
import { UserService } from '../../data-access/user.service';
import { IUserRes } from '../../utils/user.interface';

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

    // implicit input from routing
    readonly id = input<string>();

    // main entity
    protected user!: UserCreateEditModel;

    // user interaction
    private readonly userIteractionSubj: Subject<UserInteractionType> =
        new Subject();
    protected userIteraction$!: Observable<IUserRes>;
    private currInteraction!: UserInteractionType;
    protected allowedInteraction = signal<UserInteractionType>('create');

    // computed
    protected isCreateMode = computed<boolean>(() => {
        return this.allowedInteraction() === 'create';
    });
    protected isUpdateMode = computed<boolean>(() => {
        return this.allowedInteraction() === 'update';
    });

    // auxiliary constants
    protected readonly userRolesEnum = UserRolesEnum;

    ngOnInit(): void {
        const stateUser = history.state?.['user'];
        this.allowedInteraction.set(stateUser ? 'update' : 'create');
        this.user = new UserCreateEditModel(stateUser);
        this.userIteraction$ = this.getUserInteraction();
    }

    protected onBtnClick(action: UserInteractionType): void {
        this.userIteractionSubj.next(action);
    }

    private getUserInteraction(): Observable<IAccountRes> {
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

    private getRequest(action: UserInteractionType): Observable<IAccountRes> {
        switch (action) {
            case 'create':
                return this.userService.create(this.user.toCreateDTO());
            case 'update':
                return this.userService.update(
                    this.user.id!,
                    this.user.toUpdateDTO(),
                );
            case 'delete':
                return this.userService.delete(this.user.id!);
        }
    }
}

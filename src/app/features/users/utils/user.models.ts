import { IAccount, IUserRes, UserRolesEnum } from '@app/utils';
import { MetaDataReqModel } from '@app/utils/models/generic.models';
import { IUserCreateDTO, IUserUpdateDTO } from './user.interface';

export class UserCreateEditModel {
    id?: string;
    username: string;
    email: string;
    role: UserRolesEnum;
    password?: string;

    constructor(user?: IUserRes) {
        const { id, username, email, role } = user ?? {};
        this.id = id ?? '';
        this.username = username ?? '';
        this.email = email ?? '';
        this.role = role ?? UserRolesEnum.GUEST;
    }

    toCreateDTO(): IUserCreateDTO {
        return {
            username: this.username,
            email: this.email,
            role: this.role,
            password: this.password!,
        };
    }

    toUpdateDTO(): IUserUpdateDTO {
        return {
            id: this.id!,
            username: this.username,
            email: this.email,
            role: this.role,
        };
    }

    static fromAccountDTO(account: IAccount): UserCreateEditModel {
        const user = new UserCreateEditModel();
        user.id = account.id;
        user.username = account.username;
        user.email = account.email;
        user.role = account.role;
        return user;
    }
}

export class UserQuery extends MetaDataReqModel {
    role?: UserRolesEnum;
    constructor(
        public search?: string,
        role?: string,
        page?: string | number,
        pageSize?: string | number,
        sort?: string,
    ) {
        super(page, pageSize, sort);
        this.role = role as UserRolesEnum;
    }
}

import {
    IUserRes,
    UserCreateType,
    UserRolesEnum,
    UserUpdateType,
} from '@app/utils';

export interface IUserWithPassword extends IUserRes {
    password?: string; // new property
}

export interface IUserCreateDTO extends UserCreateType {
    username: string;
    email: string;
    password: string;
    role: UserRolesEnum;
}

export interface IUserUpdateDTO extends UserUpdateType {
    id: string;
    username: string;
    email: string;
    role: UserRolesEnum;
}

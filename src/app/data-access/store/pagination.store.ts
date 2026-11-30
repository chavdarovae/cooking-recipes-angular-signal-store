import { computed } from '@angular/core';
import {
    patchState,
    signalStore,
    withComputed,
    withHooks,
    withMethods,
    withProps,
    withState,
} from '@ngrx/signals';
import { MetaDataReqModel } from '@app/utils/models/generic.models';

interface PaginationStoreState<T extends MetaDataReqModel> {
    requestMetaData: T | null;
}

const initialState: PaginationStoreState<MetaDataReqModel> = {
    requestMetaData: null,
};

export const PaginationStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withComputed((store) => ({
        prevReqMetaData: computed(() => store.requestMetaData),
    })),
    withProps(() => ({ META_DATA_KEY: 'rcpListMetaData' })),
    withMethods((store) => {
        const persisitMetaData = (metaData: MetaDataReqModel): void => {
            patchState(store, { requestMetaData: metaData });
            sessionStorage.setItem(
                store.META_DATA_KEY,
                JSON.stringify(metaData),
            );
        };
        const isMetaDataReq = (obj: any): obj is MetaDataReqModel => {
            return (
                obj &&
                typeof obj.page === 'number' &&
                typeof obj.pageSize === 'number'
            );
        };
        return {
            persisitMetaData,
            isMetaDataReq,
        };
    }),
    withHooks({
        onInit(store) {
            const rawListMetaData = sessionStorage.getItem(store.META_DATA_KEY);
            if (!rawListMetaData) {
                return;
            }

            try {
                const parcedMetaData = JSON.parse(
                    rawListMetaData,
                ) as MetaDataReqModel;
                patchState(store, { requestMetaData: parcedMetaData });
            } catch {
                localStorage.removeItem(store.META_DATA_KEY);
            }
        },
    }),
);

import { computed, Injectable, signal } from '@angular/core';
import { MetaDataReqModel } from '@app/utils/models/generic.models';

@Injectable({
    providedIn: 'root',
})
export class PaginationService<T extends MetaDataReqModel> {
    private readonly META_DATA_KEY = 'rcpListMetaData';

    private _requestMetaData = signal<T | null>(null);
    prevReqMetaData = computed(() => this._requestMetaData());

    constructor() {
        const rawListMetaData = sessionStorage.getItem(this.META_DATA_KEY);
        if (!rawListMetaData) {
            return;
        }

        try {
            const parcedMetaData = JSON.parse(rawListMetaData) as T;
            this._requestMetaData.set(parcedMetaData);
        } catch {
            localStorage.removeItem(this.META_DATA_KEY);
        }
    }

    persisitMedaData(metaData: T): void {
        this._requestMetaData.set(metaData);
        sessionStorage.setItem(this.META_DATA_KEY, JSON.stringify(metaData));
    }

    isMetaDataReq(obj: any): obj is MetaDataReqModel {
        return (
            obj &&
            typeof obj.page === 'number' &&
            typeof obj.pageSize === 'number'
        );
    }
}

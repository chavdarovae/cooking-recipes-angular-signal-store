import {
    ApplicationConfig,
    importProvidersFrom,
    provideZoneChangeDetection,
    provideZonelessChangeDetection,
} from '@angular/core';
import {
    provideRouter,
    withComponentInputBinding,
    withHashLocation,
} from '@angular/router';

import {
    HTTP_INTERCEPTORS,
    provideHttpClient,
    withInterceptorsFromDi,
    withXhr,
} from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { routes } from './app.routes';
import {
    AuthInterceptor,
    ErrorCatchingInterceptor,
    LoaderInterceptor,
} from './data-access';

export const appConfig: ApplicationConfig = {
    providers: [
        // provideZoneChangeDetection({ eventCoalescing: true }),
        provideZonelessChangeDetection(),
        provideRouter(routes, withComponentInputBinding(), withHashLocation()),
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        {
            provide: HTTP_INTERCEPTORS,
            useClass: AuthInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: ErrorCatchingInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: LoaderInterceptor,
            multi: true,
        },
        importProvidersFrom(BrowserAnimationsModule),
    ],
};

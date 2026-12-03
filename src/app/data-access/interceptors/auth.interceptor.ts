import {
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
    HttpXsrfTokenExtractor,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    // services
    private tokenService = inject(HttpXsrfTokenExtractor);

    intercept(
        req: HttpRequest<unknown>,
        next: HttpHandler,
    ): Observable<HttpEvent<unknown>> {
        const token = this.tokenService.getToken();

        const clonedReq = req.clone({
            withCredentials: true,
            ...(token !== null
                ? { setHeaders: { 'X-XSRF-TOKEN': token } }
                : {}),
        });

        return next.handle(clonedReq);
    }
}

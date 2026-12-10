import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
/**
 * Service for handling user authentication and authorization.
 *
 * Session storage contract: exactly two keys, both read at call time so a page
 * refresh keeps the session alive for the life of the tab.
 *   - 'jwt'    : the JWT returned by the login endpoint
 *   - 'userId' : the numeric id of the logged-in user
 */
export class AuthenticationService {

  // Define the base URL for the backend API
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {
  }

  /**
   * Perform user login.
   *
   * @param email - The user's email address.
   * @param password - The user's password.
   * @returns An Observable with the login result or an error.
   */
  login(email: string, password: string): Observable<any> {
    const authInfo = { emailAddress: email, password: password };
    return this.http.post(`${this.baseUrl}/auth/users/login/`, authInfo).pipe(
      tap((response: any) => {
        // The login response is { jwt, user: { id, ... } }. Store both halves of
        // the session, or neither: a token without an id is not a usable session.
        const userId = response?.user?.id;
        if (response?.jwt && userId !== undefined && userId !== null) {
          localStorage.setItem('jwt', response.jwt);
          localStorage.setItem('userId', String(userId));
        }
      })
    );
  }

  /**
   * Register a new user.
   *
   * @param email - The user's email address.
   * @param password - The user's password.
   * @returns An Observable with the registration result or an error.
   */
  register(email: string, password: string): Observable<any> {
    const authInfo = { emailAddress: email, password: password };
    return this.http.post(`${this.baseUrl}/auth/users/register/`, authInfo).pipe(
      catchError((error: HttpErrorResponse) => {
        // Log the error
        console.error('Registration failed:', error);
        // Return an observable with the error
        return throwError(() => error);
      })
    );
  }

  /**
   * Get the JWT token.
   *
   * @returns The JWT token or null if not available.
   */
  getJwtToken(): string | null {
    return localStorage.getItem('jwt');
  }

  /**
   * Get the user's ID.
   *
   * @returns The user's numeric ID or null if not available.
   */
  getUserId(): number | null {
    const stored = localStorage.getItem('userId');
    if (stored === null || stored === '') {
      return null;
    }
    const userId = Number(stored);
    return Number.isFinite(userId) ? userId : null;
  }

  /**
   * Clear the session (token and user id).
   *
   * The app has no logout control yet; wire this to one when it is added.
   */
  logout(): void {
    localStorage.removeItem('jwt');
    localStorage.removeItem('userId');
  }
}

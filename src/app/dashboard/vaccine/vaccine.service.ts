import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { Vaccine } from './vaccine.model';
import { AuthenticationService } from '../../authentication/authentication.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class VaccineService {
  private baseUrl = `${environment.apiBaseUrl}/api/vaccines`;

  constructor(private http: HttpClient, private authenticationService: AuthenticationService) {}

  /**
   * Reads the signed-in session once.
   * @returns The numeric user id plus the request options, or null when not signed in.
   */
  private session(): { userId: number; options: { headers: HttpHeaders } } | null {
    const token = this.authenticationService.getJwtToken();
    const userId = this.authenticationService.getUserId();

    if (token === null || userId === null) {
      return null;
    }

    return {
      userId,
      options: {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        }),
      },
    };
  }

  /**
   * Fetch administered vaccines for a specific child.
   * @param childId - The ID of the child for whom to fetch administered vaccines.
   * @returns An Observable of Vaccine[] representing the administered vaccines.
   */
  getAdministeredVaccines(childId: number): Observable<Vaccine[]> {
    const session = this.session();
    if (session === null) {
      return throwError(() => new Error('Not signed in: no JWT token or user id in this session'));
    }

    const url = `${this.baseUrl}/users/${session.userId}/children/${childId}/vaccines/administered/`;
    return this.http.get<Vaccine[]>(url, session.options);
  }

  /**
   * Fetch overdue vaccines for a specific child.
   * @param childId - The ID of the child for whom to fetch overdue vaccines.
   * @returns An Observable of Vaccine[] representing the overdue vaccines.
   */
  getOverdueVaccines(childId: number): Observable<Vaccine[]> {
    const session = this.session();
    if (session === null) {
      return throwError(() => new Error('Not signed in: no JWT token or user id in this session'));
    }

    const url = `${this.baseUrl}/users/${session.userId}/children/${childId}/vaccines/overdue/`;
    return this.http.get<Vaccine[]>(url, session.options);
  }

  /**
   * Fetch remaining vaccines for a specific child.
   * @param childId - The ID of the child for whom to fetch remaining vaccines.
   * @returns An Observable of Vaccine[] representing the remaining vaccines.
   */
  getRemainingVaccines(childId: number): Observable<Vaccine[]> {
    const session = this.session();
    if (session === null) {
      return throwError(() => new Error('Not signed in: no JWT token or user id in this session'));
    }

    const url = `${this.baseUrl}/users/${session.userId}/children/${childId}/vaccines/remaining/`;
    return this.http.get<Vaccine[]>(url, session.options);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { Child } from "./models/child.model";
import { AuthenticationService } from "../../authentication/authentication.service";
import { RequestChild } from "./models/request.child.model";
import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
/**
 * Service for managing child-related operations.
 */
export class ChildService {
  private baseUrl = `${environment.apiBaseUrl}/api/users`;

  constructor(private http: HttpClient, private authenticationService: AuthenticationService) {
  }

  /**
   * Reads the signed-in session once.
   * @returns The numeric user id plus the JSON headers, or null when not signed in.
   */
  private session(): { userId: number; headers: HttpHeaders } | null {
    const token = this.authenticationService.getJwtToken();
    const userId = this.authenticationService.getUserId();

    if (token === null || userId === null) {
      return null;
    }

    return {
      userId,
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  /**
   * Adds a new child to the user's list of children.
   * @param child - The child to be added.
   * @returns An Observable with the added child.
   */
  addChild(child: Child): Observable<Child> {
    const session = this.session();
    if (session === null) {
      return throwError(() => new Error('Not signed in: no JWT token or user id in this session'));
    }

    const addChildUrl = `${this.baseUrl}/${session.userId}/children/`;
    return this.http.post<Child>(addChildUrl, child, { headers: session.headers });
  }

  /**
   * Retrieves a list of children belonging to the user.
   * @returns An Observable with the list of children.
   */
  getChildren(): Observable<RequestChild[]> {
    const session = this.session();
    if (session === null) {
      return throwError(() => new Error('Not signed in: no JWT token or user id in this session'));
    }

    const getChildrenUrl = `${this.baseUrl}/${session.userId}/children/`;
    return this.http.get<RequestChild[]>(getChildrenUrl, { headers: session.headers });
  }

  /**
   * Retrieves detailed information about a child by ID.
   * @param id - The ID of the child to retrieve.
   * @returns An Observable with the child's details.
   */
  getChildById(id: number): Observable<RequestChild> {
    const session = this.session();
    if (session === null) {
      return throwError(() => new Error('Not signed in: no JWT token or user id in this session'));
    }

    const url = `${this.baseUrl}/${session.userId}/children/${id}/`;
    return this.http.get<RequestChild>(url, { headers: session.headers });
  }
}

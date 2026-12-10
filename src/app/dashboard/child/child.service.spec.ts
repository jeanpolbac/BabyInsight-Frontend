import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChildService } from './child.service';
import { environment } from '../../../environments/environment';

describe('ChildService', () => {
  let service: ChildService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ChildService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('fails with a readable error instead of a TypeError when no user is signed in', () => {
    let message = '';
    service.getChildren().subscribe({ error: (error: Error) => (message = error.message) });

    expect(message).toContain('Not signed in');
    httpMock.expectNone(() => true);
  });

  it('uses the signed-in numeric id in the URL and sends the bearer token', () => {
    localStorage.setItem('jwt', 'a.b.c');
    localStorage.setItem('userId', '42');

    service.getChildren().subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/users/42/children/`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer a.b.c');
    req.flush([]);
  });

  it('addresses a single child under the signed-in id', () => {
    localStorage.setItem('jwt', 'a.b.c');
    localStorage.setItem('userId', '42');

    service.getChildById(7).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/users/42/children/7/`);
    req.flush({ id: 7, name: 'Child' });
  });
});

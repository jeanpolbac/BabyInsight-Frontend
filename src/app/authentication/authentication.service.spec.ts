import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthenticationService } from './authentication.service';
import { environment } from '../../environments/environment';

describe('AuthenticationService', () => {
  let service: AuthenticationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthenticationService);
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

  it('writes exactly the keys jwt and userId on a successful login', () => {
    service.login('parent@example.com', 'secret').subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/users/login/`);
    expect(req.request.method).toBe('POST');
    req.flush({ jwt: 'header.payload.signature', user: { id: 42, emailAddress: 'parent@example.com' } });

    expect(localStorage.getItem('jwt')).toBe('header.payload.signature');
    expect(localStorage.getItem('userId')).toBe('42');
    expect(localStorage.length).toBe(2);
  });

  it('reads the token at call time rather than caching it in the constructor', () => {
    expect(service.getJwtToken()).toBeNull();

    localStorage.setItem('jwt', 'a.b.c');

    expect(service.getJwtToken()).toBe('a.b.c');
  });

  it('returns the user id as a number, and null when it is missing or unparseable', () => {
    expect(service.getUserId()).toBeNull();

    localStorage.setItem('userId', '42');
    const userId = service.getUserId();
    expect(userId).toBe(42);
    expect(typeof userId).toBe('number');

    localStorage.setItem('userId', 'not-a-number');
    expect(service.getUserId()).toBeNull();
  });

  it('logout removes both session keys', () => {
    localStorage.setItem('jwt', 'a.b.c');
    localStorage.setItem('userId', '42');

    service.logout();

    expect(localStorage.getItem('jwt')).toBeNull();
    expect(localStorage.getItem('userId')).toBeNull();
  });
});

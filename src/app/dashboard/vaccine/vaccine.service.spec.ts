import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { VaccineService } from './vaccine.service';
import { environment } from '../../../environments/environment';

describe('VaccineService', () => {
  let service: VaccineService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(VaccineService);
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
    service.getAdministeredVaccines(3).subscribe({ error: (error: Error) => (message = error.message) });

    expect(message).toContain('Not signed in');
    httpMock.expectNone(() => true);
  });

  it('uses the signed-in id in the administered URL, not the seeded demo parent', () => {
    localStorage.setItem('jwt', 'a.b.c');
    localStorage.setItem('userId', '7');

    service.getAdministeredVaccines(3).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/vaccines/users/7/children/3/vaccines/administered/`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer a.b.c');
    req.flush([]);
  });

  it('uses the signed-in id in the overdue and remaining URLs', () => {
    localStorage.setItem('jwt', 'a.b.c');
    localStorage.setItem('userId', '7');

    service.getOverdueVaccines(3).subscribe();
    service.getRemainingVaccines(3).subscribe();

    httpMock.expectOne(`${environment.apiBaseUrl}/api/vaccines/users/7/children/3/vaccines/overdue/`).flush([]);
    httpMock.expectOne(`${environment.apiBaseUrl}/api/vaccines/users/7/children/3/vaccines/remaining/`).flush([]);
  });
});

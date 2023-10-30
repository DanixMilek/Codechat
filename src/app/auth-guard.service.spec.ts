import { TestBed } from '@angular/core/testing';

import { AuthGuard } from './auth-guard.service'; // Corrige el nombre del servicio

describe('AuthGuard', () => {
  let service: AuthGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthGuard);
  });

  it('should allow logged user to access page', () => {
    service.canActivate().subscribe((isAllowed: any) => {
      expect(isAllowed).toBeTruthy();
    });
  });
});

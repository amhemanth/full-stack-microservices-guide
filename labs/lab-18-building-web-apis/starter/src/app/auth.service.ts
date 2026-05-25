import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly isAdminSubject = new BehaviorSubject<boolean>(false);
  readonly status$ = this.isAdminSubject.asObservable();

  isAdmin(): boolean {
    return this.isAdminSubject.value;
  }

  loginAsAdmin() {
    this.isAdminSubject.next(true);
  }

  logout() {
    this.isAdminSubject.next(false);
  }
}

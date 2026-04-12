import { storageService, SessionData } from '../../../services/storage.service';

export class AuthService {
  private sessionData: SessionData | null = null;

  async initialize(): Promise<void> {
    this.sessionData = await storageService.getSession();
  }

  async login(token: string, userData: any): Promise<boolean> {
    const sessionData: SessionData = {
      token,
      authenticated: true,
      userId: userData.id,
      userName: userData.name,
      userType: userData.type,
      currencyId: userData.currencyId,
      permissions: userData.permissions,
      companyDetails: userData.companyDetails,
      lang: userData.lang || 'en',
    };

    const success = await storageService.setSession(sessionData);
    if (success) {
      this.sessionData = sessionData;
    }
    return success;
  }

  async logout(): Promise<boolean> {
    const success = await storageService.clearSession();
    if (success) {
      this.sessionData = null;
    }
    return success;
  }

  getSession(): SessionData | null {
    return this.sessionData;
  }

  isAuthenticated(): boolean {
    return this.sessionData?.authenticated || false;
  }

  getToken(): string | null {
    return this.sessionData?.token || null;
  }
}

export const authService = new AuthService();

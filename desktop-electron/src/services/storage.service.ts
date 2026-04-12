export interface SessionData {
  token: string;
  authenticated: boolean;
  userId: number;
  userName: string;
  userType: number;
  currencyId: number;
  permissions: string;
  companyDetails: any;
  lang: string;
}

class StorageService {
  private get electronAPI(): any {
    return (window as any).electronAPI;
  }

  async getSession(): Promise<SessionData | null> {
    try {
      return await this.electronAPI.getSession();
    } catch (error) {
      console.error('Failed to get session:', error);
      return null;
    }
  }

  async setSession(sessionData: SessionData): Promise<boolean> {
    try {
      return await this.electronAPI.setSession(sessionData);
    } catch (error) {
      console.error('Failed to set session:', error);
      return false;
    }
  }

  async clearSession(): Promise<boolean> {
    try {
      return await this.electronAPI.clearSession();
    } catch (error) {
      console.error('Failed to clear session:', error);
      return false;
    }
  }
}

export const storageService = new StorageService();

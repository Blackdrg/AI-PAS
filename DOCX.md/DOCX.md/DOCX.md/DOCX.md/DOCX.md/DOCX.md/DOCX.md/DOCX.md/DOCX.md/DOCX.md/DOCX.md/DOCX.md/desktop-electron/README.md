# AI Automation SME Desktop App

A desktop application built with Electron for AI-Powered Automation Solutions for Small & Medium Businesses (SMEs).

## Features

- **Session Management**: Secure storage of user session data using electron-store
- **Authentication**: Login/logout functionality with persistent sessions
- **Cross-platform**: Runs on Windows, macOS, and Linux

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the app in development:
   ```bash
   npm start
   ```

## Building

To build the app for production:

```bash
npm run build
```

This will create distributable packages in the `dist` folder.

## Session Data Structure

The app stores session data with the following interface:

```typescript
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
```

## Architecture

- `main.js`: Main Electron process
- `preload.js`: Preload script for secure IPC communication
- `src/services/storage.service.ts`: Service for managing session storage
- `src/app/core/services/auth.service.ts`: Authentication service
- `index.html`: Demo UI for testing session functionality

## Security

- Uses electron-store for secure local storage
- Context isolation enabled
- No node integration in renderer process
- IPC communication through preload script

const { app, BrowserWindow, Menu, ipcMain, Notification } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

class DesktopApp {
  constructor() {
    this.mainWindow = null;
    this.config = {
      companyName: 'SmartBiz AI',
      apiUrl: 'http://localhost:5000',
      webUrl: 'http://localhost:3000'
    };
  }

  createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js')
      },
      icon: path.join(__dirname, 'assets/icon.png'),
      title: this.config.companyName,
      show: false
    });

    // Load the web app
    this.mainWindow.loadURL(this.config.webUrl);

    // Show window when ready
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow.show();
      
      if (isDev) {
        this.mainWindow.webContents.openDevTools();
      }
    });

    // Handle window closed
    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });

    // Setup menu
    this.createMenu();
    
    // Setup notifications
    this.setupNotifications();
  }

  createMenu() {
    const template = [
      {
        label: 'File',
        submenu: [
          {
            label: 'New Lead',
            accelerator: 'CmdOrCtrl+N',
            click: () => this.openNewLead()
          },
          {
            label: 'Generate Report',
            accelerator: 'CmdOrCtrl+R',
            click: () => this.generateReport()
          },
          { type: 'separator' },
          {
            label: 'Exit',
            accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
            click: () => app.quit()
          }
        ]
      },
      {
        label: 'View',
        submenu: [
          {
            label: 'Dashboard',
            accelerator: 'CmdOrCtrl+D',
            click: () => this.navigateTo('/dashboard')
          },
          {
            label: 'Leads',
            accelerator: 'CmdOrCtrl+L',
            click: () => this.navigateTo('/leads')
          },
          {
            label: 'Analytics',
            accelerator: 'CmdOrCtrl+A',
            click: () => this.navigateTo('/analytics')
          },
          { type: 'separator' },
          {
            label: 'Reload',
            accelerator: 'CmdOrCtrl+Shift+R',
            click: () => this.mainWindow.reload()
          },
          {
            label: 'Toggle Developer Tools',
            accelerator: 'F12',
            click: () => this.mainWindow.webContents.toggleDevTools()
          }
        ]
      },
      {
        label: 'AI',
        submenu: [
          {
            label: 'AI Chat',
            accelerator: 'CmdOrCtrl+Shift+C',
            click: () => this.openAIChat()
          },
          {
            label: 'Generate Insights',
            accelerator: 'CmdOrCtrl+I',
            click: () => this.generateInsights()
          },
          {
            label: 'Score Leads',
            accelerator: 'CmdOrCtrl+S',
            click: () => this.scoreLeads()
          }
        ]
      },
      {
        label: 'Help',
        submenu: [
          {
            label: 'About',
            click: () => this.showAbout()
          },
          {
            label: 'Documentation',
            click: () => this.openDocumentation()
          }
        ]
      }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  setupNotifications() {
    // Listen for notification requests from renderer
    ipcMain.on('show-notification', (event, { title, body, type }) => {
      if (Notification.isSupported()) {
        const notification = new Notification({
          title,
          body,
          icon: path.join(__dirname, 'assets/icon.png')
        });

        notification.show();
        
        notification.on('click', () => {
          this.mainWindow.focus();
        });
      }
    });

    // Setup real-time notifications
    this.setupRealTimeNotifications();
  }

  setupRealTimeNotifications() {
    // Simulate real-time notifications
    setInterval(() => {
      if (Math.random() > 0.95) { // 5% chance every 10 seconds
        const notifications = [
          { title: 'New Lead', body: 'High-score lead received (Score: 92/100)' },
          { title: 'AI Alert', body: 'Anomaly detected in user behavior' },
          { title: 'Report Ready', body: 'Daily analytics report generated' }
        ];
        
        const notification = notifications[Math.floor(Math.random() * notifications.length)];
        
        if (Notification.isSupported()) {
          new Notification({
            title: notification.title,
            body: notification.body,
            icon: path.join(__dirname, 'assets/icon.png')
          }).show();
        }
      }
    }, 10000);
  }

  // Menu action handlers
  openNewLead() {
    this.mainWindow.webContents.executeJavaScript(`
      window.postMessage({ type: 'OPEN_NEW_LEAD' }, '*');
    `);
  }

  generateReport() {
    this.mainWindow.webContents.executeJavaScript(`
      window.postMessage({ type: 'GENERATE_REPORT' }, '*');
    `);
  }

  navigateTo(path) {
    this.mainWindow.webContents.executeJavaScript(`
      window.location.hash = '${path}';
    `);
  }

  openAIChat() {
    this.mainWindow.webContents.executeJavaScript(`
      window.postMessage({ type: 'OPEN_AI_CHAT' }, '*');
    `);
  }

  generateInsights() {
    this.mainWindow.webContents.executeJavaScript(`
      window.postMessage({ type: 'GENERATE_INSIGHTS' }, '*');
    `);
  }

  scoreLeads() {
    this.mainWindow.webContents.executeJavaScript(`
      window.postMessage({ type: 'SCORE_LEADS' }, '*');
    `);
  }

  showAbout() {
    const { dialog } = require('electron');
    dialog.showMessageBox(this.mainWindow, {
      type: 'info',
      title: 'About',
      message: this.config.companyName,
      detail: 'AI-Powered Automation Solutions for SMEs\nVersion 1.0.0\nBuilt with Electron'
    });
  }

  openDocumentation() {
    const { shell } = require('electron');
    shell.openExternal('https://github.com/your-repo/docs');
  }
}

// App event handlers
const desktopApp = new DesktopApp();

app.whenReady().then(() => {
  desktopApp.createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      desktopApp.createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    const { shell } = require('electron');
    shell.openExternal(navigationUrl);
  });
});

module.exports = desktopApp;
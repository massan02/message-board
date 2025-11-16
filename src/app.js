/**
 * App Module
 * メインアプリケーションロジック - イベントハンドリングと画面遷移
 */

class App {
  constructor() {
    this.ui = ui; // From ui.js
    this.storage = storage; // From storage.js
    this.init();
    this.setupEventListeners();
  }

  init() {
    // Load saved state
    const savedState = this.storage.loadState();

    if (savedState && savedState.userId) {
      // User already logged in
      initializeModels(savedState);
      this.showMessageBoard();
    } else {
      // Show login screen
      this.showLoginScreen();
    }
  }

  setupEventListeners() {
    // Login button
    const loginButton = document.getElementById('login-button');
    if (loginButton) {
      loginButton.addEventListener('click', () => this.handleLogin());
    }

    // Login input - allow Enter key
    const loginInput = document.getElementById('login-input');
    if (loginInput) {
      loginInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleLogin();
        }
      });
    }

    // Send button
    const sendButton = document.getElementById('send-button');
    if (sendButton) {
      sendButton.addEventListener('click', () => this.handleSendMessage());
    }

    // Message input - allow Enter key
    const messageInput = document.getElementById('message-input');
    if (messageInput) {
      messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleSendMessage();
        }
      });
    }
  }

  handleLogin() {
    const loginName = this.ui.getLoginInput().trim();

    try {
      User.login(loginName);
      this.saveState();
      this.showMessageBoard();
      this.ui.clearInput('login');
    } catch (error) {
      this.ui.showError('login', error.message);
    }
  }

  handleSendMessage() {
    const messageContent = this.ui.getMessageInput().trim();
    const currentUser = User.getCurrent();

    if (!currentUser) {
      this.ui.showError('message', 'ログインしてください');
      return;
    }

    try {
      Message.post(currentUser.id, messageContent);
      this.saveState();
      this.showMessageBoard();
      this.ui.clearInput('message');
    } catch (error) {
      this.ui.showError('message', error.message);
    }
  }

  showLoginScreen() {
    this.ui.showLoginScreen();
  }

  showMessageBoard() {
    const currentUser = User.getCurrent();
    const messages = Message.getAll();

    if (currentUser) {
      this.ui.showMessageBoard(currentUser.id, messages);
    }
  }

  saveState() {
    const state = saveModelState();
    this.storage.saveState(state);
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new App();
});

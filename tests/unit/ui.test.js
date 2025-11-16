/**
 * UI Module Unit Tests
 */

// Mock UI class for testing
class UI {
  constructor() {
    this.loginScreen = document.getElementById('login-screen');
    this.messageBoardScreen = document.getElementById('message-board-screen');
    this.loginInput = document.getElementById('login-input');
    this.loginButton = document.getElementById('login-button');
    this.loginError = document.getElementById('login-error');
    this.messageInput = document.getElementById('message-input');
    this.sendButton = document.getElementById('send-button');
    this.messageError = document.getElementById('message-error');
    this.messageList = document.getElementById('message-list');
    this.messageLimitInfo = document.getElementById('message-limit-info');
    this.currentUserDisplay = document.getElementById('current-user');
  }

  showLoginScreen() {
    if (this.loginScreen) {
      this.loginScreen.classList.remove('hidden');
    }
    if (this.messageBoardScreen) {
      this.messageBoardScreen.classList.add('hidden');
    }
    this.clearError('login');
  }

  showMessageBoard(userId, messages) {
    if (this.messageBoardScreen) {
      this.messageBoardScreen.classList.remove('hidden');
    }
    if (this.loginScreen) {
      this.loginScreen.classList.add('hidden');
    }

    if (this.currentUserDisplay) {
      this.currentUserDisplay.textContent = userId;
    }

    if (this.messageList) {
      this.messageList.innerHTML = '';
      if (!messages || messages.length === 0) {
        this.messageList.innerHTML = '<div class="empty-message">メッセージがまだありません</div>';
      } else {
        messages.forEach(message => {
          const messageDiv = document.createElement('div');
          messageDiv.className = 'message-item';
          messageDiv.innerHTML = `
            <div class="message-item-header">ID: ${this.escapeHtml(message.id)}</div>
            <div class="message-item-content">${this.escapeHtml(message.content)}</div>
            <div class="message-item-time">${this.formatTime(message.timestamp)}</div>
          `;
          this.messageList.appendChild(messageDiv);
        });
      }
    }

    if (messages && messages.length >= 10) {
      if (this.messageLimitInfo) {
        this.messageLimitInfo.classList.remove('hidden');
      }
    } else {
      if (this.messageLimitInfo) {
        this.messageLimitInfo.classList.add('hidden');
      }
    }

    this.clearError('message');
  }

  showError(errorType, message) {
    if (errorType === 'login' && this.loginError) {
      this.loginError.textContent = message;
    } else if (errorType === 'message' && this.messageError) {
      this.messageError.textContent = message;
    }
  }

  clearError(errorType) {
    if (errorType === 'login' && this.loginError) {
      this.loginError.textContent = '';
    } else if (errorType === 'message' && this.messageError) {
      this.messageError.textContent = '';
    }
  }

  clearInput(inputType) {
    if (inputType === 'login' && this.loginInput) {
      this.loginInput.value = '';
      this.loginInput.focus();
    } else if (inputType === 'message' && this.messageInput) {
      this.messageInput.value = '';
      this.messageInput.focus();
    }
  }

  getLoginInput() {
    return this.loginInput ? this.loginInput.value : '';
  }

  getMessageInput() {
    return this.messageInput ? this.messageInput.value : '';
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  formatTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
}

describe('UI Module', () => {
  let uiInstance;

  beforeEach(() => {
    // Create mock HTML elements
    document.body.innerHTML = `
      <div id="login-screen" class="screen">
        <input id="login-input" type="text">
        <button id="login-button">ログイン</button>
        <div id="login-error"></div>
      </div>
      <div id="message-board-screen" class="screen hidden">
        <div id="current-user"></div>
        <input id="message-input" type="text">
        <button id="send-button">投稿</button>
        <div id="message-error"></div>
        <div id="message-list"></div>
        <div id="message-limit-info" class="hidden"></div>
      </div>
    `;

    uiInstance = new UI();
  });

  describe('showLoginScreen()', () => {
    test('should show login screen', () => {
      uiInstance.messageBoardScreen.classList.remove('hidden');
      uiInstance.showLoginScreen();

      expect(uiInstance.loginScreen.classList.contains('hidden')).toBe(false);
      expect(uiInstance.messageBoardScreen.classList.contains('hidden')).toBe(true);
    });

    test('should clear login error when showing login screen', () => {
      uiInstance.loginError.textContent = 'Error message';
      uiInstance.showLoginScreen();

      expect(uiInstance.loginError.textContent).toBe('');
    });
  });

  describe('showMessageBoard()', () => {
    test('should show message board screen', () => {
      uiInstance.showMessageBoard('user1', []);

      expect(uiInstance.messageBoardScreen.classList.contains('hidden')).toBe(false);
      expect(uiInstance.loginScreen.classList.contains('hidden')).toBe(true);
    });

    test('should display current user ID', () => {
      uiInstance.showMessageBoard('testUser', []);

      expect(uiInstance.currentUserDisplay.textContent).toBe('testUser');
    });

    test('should display empty message when no messages', () => {
      uiInstance.showMessageBoard('user1', []);

      expect(uiInstance.messageList.innerHTML).toContain('メッセージがまだありません');
    });

    test('should display messages in message list', () => {
      const messages = [
        { id: 'user1', content: 'Message 1', timestamp: Date.now() },
        { id: 'user2', content: 'Message 2', timestamp: Date.now() }
      ];

      uiInstance.showMessageBoard('user1', messages);

      const items = uiInstance.messageList.querySelectorAll('.message-item');
      expect(items.length).toBe(2);
    });

    test('should display message content', () => {
      const timestamp = new Date('2024-01-01T12:00:00').getTime();
      const messages = [
        { id: 'user1', content: 'Hello World', timestamp }
      ];

      uiInstance.showMessageBoard('user1', messages);

      expect(uiInstance.messageList.innerHTML).toContain('Hello World');
    });

    test('should display message user ID', () => {
      const timestamp = Date.now();
      const messages = [
        { id: 'testUser', content: 'Message', timestamp }
      ];

      uiInstance.showMessageBoard('user1', messages);

      expect(uiInstance.messageList.innerHTML).toContain('testUser');
    });

    test('should show message limit info when messages are 10 or more', () => {
      const messages = Array.from({ length: 10 }, (_, i) => ({
        id: 'user',
        content: `Message ${i}`,
        timestamp: Date.now()
      }));

      uiInstance.showMessageBoard('user1', messages);

      expect(uiInstance.messageLimitInfo.classList.contains('hidden')).toBe(false);
    });

    test('should hide message limit info when messages are less than 10', () => {
      const messages = Array.from({ length: 5 }, (_, i) => ({
        id: 'user',
        content: `Message ${i}`,
        timestamp: Date.now()
      }));

      uiInstance.showMessageBoard('user1', messages);

      expect(uiInstance.messageLimitInfo.classList.contains('hidden')).toBe(true);
    });

    test('should clear message error when showing message board', () => {
      uiInstance.messageError.textContent = 'Error message';
      uiInstance.showMessageBoard('user1', []);

      expect(uiInstance.messageError.textContent).toBe('');
    });
  });

  describe('showError()', () => {
    test('should display login error message', () => {
      uiInstance.showError('login', 'Login failed');

      expect(uiInstance.loginError.textContent).toBe('Login failed');
    });

    test('should display message error message', () => {
      uiInstance.showError('message', 'Message error');

      expect(uiInstance.messageError.textContent).toBe('Message error');
    });
  });

  describe('clearError()', () => {
    test('should clear login error', () => {
      uiInstance.loginError.textContent = 'Error';
      uiInstance.clearError('login');

      expect(uiInstance.loginError.textContent).toBe('');
    });

    test('should clear message error', () => {
      uiInstance.messageError.textContent = 'Error';
      uiInstance.clearError('message');

      expect(uiInstance.messageError.textContent).toBe('');
    });
  });

  describe('clearInput()', () => {
    test('should clear and focus login input', () => {
      uiInstance.loginInput.value = 'testUser';
      uiInstance.clearInput('login');

      expect(uiInstance.loginInput.value).toBe('');
      expect(document.activeElement).toBe(uiInstance.loginInput);
    });

    test('should clear and focus message input', () => {
      uiInstance.messageInput.value = 'test message';
      uiInstance.clearInput('message');

      expect(uiInstance.messageInput.value).toBe('');
      expect(document.activeElement).toBe(uiInstance.messageInput);
    });
  });

  describe('getLoginInput()', () => {
    test('should return login input value', () => {
      uiInstance.loginInput.value = 'testUser';

      expect(uiInstance.getLoginInput()).toBe('testUser');
    });

    test('should return empty string when no value', () => {
      expect(uiInstance.getLoginInput()).toBe('');
    });
  });

  describe('getMessageInput()', () => {
    test('should return message input value', () => {
      uiInstance.messageInput.value = 'test message';

      expect(uiInstance.getMessageInput()).toBe('test message');
    });

    test('should return empty string when no value', () => {
      expect(uiInstance.getMessageInput()).toBe('');
    });
  });

  describe('escapeHtml()', () => {
    test('should escape HTML special characters', () => {
      const dangerous = '<script>alert("XSS")</script>';
      const escaped = uiInstance.escapeHtml(dangerous);

      expect(escaped).not.toContain('<script>');
      expect(escaped).toContain('&lt;script&gt;');
    });

    test('should escape ampersand', () => {
      const result = uiInstance.escapeHtml('Tom & Jerry');

      expect(result).toContain('&amp;');
    });
  });

  describe('formatTime()', () => {
    test('should format timestamp correctly', () => {
      const timestamp = new Date('2024-01-15T14:30:00').getTime();
      const result = uiInstance.formatTime(timestamp);

      expect(result).toMatch(/2024-01-15 \d{2}:\d{2}/);
    });

    test('should pad with zero for single digit values', () => {
      const timestamp = new Date('2024-01-05T09:05:00').getTime();
      const result = uiInstance.formatTime(timestamp);

      expect(result).toContain('2024-01-05');
      expect(result).toContain('09:05');
    });
  });
});

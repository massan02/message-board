/**
 * UI Module
 * DOM操作と画面表示のロジック
 */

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

    // Display current user
    if (this.currentUserDisplay) {
      this.currentUserDisplay.textContent = userId;
    }

    // Display messages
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

    // Show/hide message limit info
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

// Global UI instance
const ui = new UI();

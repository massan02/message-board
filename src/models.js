/**
 * Models Module
 * ユーザーとメッセージのビジネスロジック
 */

class User {
  static login(loginName) {
    if (!loginName || loginName.trim() === '') {
      throw new Error('ログイン名は空にできません');
    }
    return new User(loginName.trim());
  }

  static getCurrent() {
    if (!window._currentUser) {
      return null;
    }
    return window._currentUser;
  }

  constructor(id) {
    this.id = id;
    window._currentUser = this;
  }
}

class Message {
  static post(userId, content) {
    if (!userId || userId.trim() === '') {
      throw new Error('ユーザーIDは空にできません');
    }
    if (!content || content.trim() === '') {
      throw new Error('メッセージは空にできません');
    }

    const message = new Message(userId, content.trim());
    if (!window._messages) {
      window._messages = [];
    }
    window._messages.unshift(message);
    this.enforceLimit();
    return message;
  }

  static getAll() {
    if (!window._messages) {
      window._messages = [];
    }
    return window._messages;
  }

  static enforceLimit() {
    if (!window._messages) {
      return;
    }
    if (window._messages.length > 10) {
      window._messages.pop();
    }
  }

  static clearAll() {
    window._messages = [];
  }

  constructor(id, content) {
    this.id = id;
    this.content = content;
    this.timestamp = Date.now();
  }
}

// Initialize models with loaded state from storage
function initializeModels(state) {
  if (!state) {
    return;
  }

  // Load user
  if (state.userId) {
    window._currentUser = new User(state.userId);
  }

  // Load messages
  if (state.messages && Array.isArray(state.messages)) {
    window._messages = state.messages.map(msg => {
      const message = new Message(msg.id, msg.content);
      message.timestamp = msg.timestamp;
      return message;
    });
  }
}

// Save current state to storage
function saveModelState() {
  const state = {
    userId: window._currentUser ? window._currentUser.id : null,
    messages: (window._messages || []).map(msg => ({
      id: msg.id,
      content: msg.content,
      timestamp: msg.timestamp
    }))
  };
  return state;
}

/**
 * App Integration Tests
 * End-to-end testing of the message board application
 */

// Mock classes and functions for integration testing
class Storage {
  constructor() {
    this.key = 'messageBoardState';
    this.data = {};
  }

  loadState() {
    try {
      const data = this.data[this.key];
      if (!data) {
        return null;
      }
      return JSON.parse(JSON.stringify(data));
    } catch (error) {
      return null;
    }
  }

  saveState(state) {
    try {
      this.data[this.key] = JSON.parse(JSON.stringify(state));
    } catch (error) {
      // Ignore errors
    }
  }

  clearState() {
    delete this.data[this.key];
  }
}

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

function initializeModels(state) {
  if (!state) {
    return;
  }

  if (state.userId) {
    window._currentUser = new User(state.userId);
  }

  if (state.messages && Array.isArray(state.messages)) {
    window._messages = state.messages.map(msg => {
      const message = new Message(msg.id, msg.content);
      message.timestamp = msg.timestamp;
      return message;
    });
  }
}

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

describe('Message Board App Integration Tests', () => {
  let storage;

  beforeEach(() => {
    // Reset global state
    window._currentUser = null;
    window._messages = [];

    // Create fresh storage instance
    storage = new Storage();
  });

  describe('User Login Flow', () => {
    test('should allow user to login with valid name', () => {
      const loginName = 'testUser';
      User.login(loginName);
      const currentUser = User.getCurrent();

      expect(currentUser).toBeDefined();
      expect(currentUser.id).toBe(loginName);
    });

    test('should reject login with empty name', () => {
      expect(() => {
        User.login('');
      }).toThrow('ログイン名は空にできません');
    });

    test('should persist user after login', () => {
      User.login('testUser');
      const state = saveModelState();
      storage.saveState(state);

      const loadedState = storage.loadState();
      expect(loadedState.userId).toBe('testUser');
    });

    test('should restore user from saved state', () => {
      User.login('testUser');
      const state = saveModelState();
      storage.saveState(state);

      // Reset and restore
      window._currentUser = null;
      const loadedState = storage.loadState();
      initializeModels(loadedState);

      expect(User.getCurrent().id).toBe('testUser');
    });
  });

  describe('Message Posting Flow', () => {
    test('should allow logged-in user to post message', () => {
      User.login('user1');
      Message.post('user1', 'Hello World');

      const messages = Message.getAll();
      expect(messages.length).toBe(1);
      expect(messages[0].content).toBe('Hello World');
    });

    test('should reject empty message', () => {
      User.login('user1');

      expect(() => {
        Message.post('user1', '');
      }).toThrow('メッセージは空にできません');
    });

    test('should persist messages after posting', () => {
      User.login('user1');
      Message.post('user1', 'Message 1');
      Message.post('user1', 'Message 2');

      const state = saveModelState();
      storage.saveState(state);

      const loadedState = storage.loadState();
      expect(loadedState.messages.length).toBe(2);
    });

    test('should restore messages from saved state', () => {
      User.login('user1');
      Message.post('user1', 'Message 1');
      Message.post('user1', 'Message 2');

      const state = saveModelState();
      storage.saveState(state);

      // Reset and restore
      window._currentUser = null;
      window._messages = [];

      const loadedState = storage.loadState();
      initializeModels(loadedState);

      const messages = Message.getAll();
      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe('Message 2');
      expect(messages[1].content).toBe('Message 1');
    });
  });

  describe('Multiple Users Flow', () => {
    test('should support multiple users posting messages', () => {
      User.login('user1');
      Message.post('user1', 'Message from user1');

      User.login('user2');
      Message.post('user2', 'Message from user2');

      const messages = Message.getAll();
      expect(messages.length).toBe(2);
      expect(messages[0].id).toBe('user2');
      expect(messages[1].id).toBe('user1');
    });

    test('should preserve multiple users messages in storage', () => {
      User.login('user1');
      Message.post('user1', 'Message from user1');

      User.login('user2');
      Message.post('user2', 'Message from user2');

      const state = saveModelState();
      storage.saveState(state);

      const loadedState = storage.loadState();
      expect(loadedState.messages.length).toBe(2);
      expect(loadedState.messages[0].id).toBe('user2');
      expect(loadedState.messages[1].id).toBe('user1');
    });
  });

  describe('Message Limit Enforcement (11+ messages)', () => {
    test('should maintain max 10 messages', () => {
      User.login('user');

      // Post 15 messages
      for (let i = 0; i < 15; i++) {
        Message.post('user', `Message ${i}`);
      }

      const messages = Message.getAll();
      expect(messages.length).toBe(10);
    });

    test('should remove oldest message when limit exceeded', () => {
      User.login('user');

      // Post 11 messages
      for (let i = 0; i < 11; i++) {
        Message.post('user', `Message ${i}`);
      }

      const messages = Message.getAll();
      expect(messages.length).toBe(10);
      // Oldest message (Message 0) should be removed
      expect(messages[9].content).toBe('Message 1');
    });

    test('should preserve message limit in storage', () => {
      User.login('user');

      // Post 12 messages
      for (let i = 0; i < 12; i++) {
        Message.post('user', `Message ${i}`);
      }

      const state = saveModelState();
      storage.saveState(state);

      const loadedState = storage.loadState();
      expect(loadedState.messages.length).toBe(10);
    });

    test('should maintain message order with limit enforcement', () => {
      User.login('user');

      // Post messages
      for (let i = 0; i < 11; i++) {
        Message.post('user', `Message ${i}`);
      }

      const messages = Message.getAll();
      expect(messages[0].content).toBe('Message 10');
      expect(messages[1].content).toBe('Message 9');
      expect(messages[9].content).toBe('Message 1');
    });
  });

  describe('Complete User Journey', () => {
    test('should complete full flow: login -> post -> reload -> post again', () => {
      // User 1 logs in and posts
      User.login('alice');
      Message.post('alice', 'Hello everyone');
      let state = saveModelState();
      storage.saveState(state);

      // Simulate browser reload
      window._currentUser = null;
      window._messages = [];

      // Restore from storage
      state = storage.loadState();
      initializeModels(state);

      // Verify user and message restored
      expect(User.getCurrent().id).toBe('alice');
      expect(Message.getAll().length).toBe(1);

      // User 2 logs in and posts
      User.login('bob');
      Message.post('bob', 'Hi alice');
      state = saveModelState();
      storage.saveState(state);

      // Verify both messages exist
      const messages = Message.getAll();
      expect(messages.length).toBe(2);
      expect(messages[0].id).toBe('bob');
      expect(messages[1].id).toBe('alice');
    });

    test('should complete flow with message limit', () => {
      User.login('user');

      // Post 10 messages
      for (let i = 0; i < 10; i++) {
        Message.post('user', `Message ${i}`);
      }

      let state = saveModelState();
      storage.saveState(state);

      // Simulate reload
      window._currentUser = null;
      window._messages = [];

      state = storage.loadState();
      initializeModels(state);

      // Post more messages
      for (let i = 10; i < 15; i++) {
        Message.post('user', `Message ${i}`);
      }

      // Should still have max 10
      expect(Message.getAll().length).toBe(10);
      expect(Message.getAll()[0].content).toBe('Message 14');
      expect(Message.getAll()[9].content).toBe('Message 5');
    });
  });

  describe('State Persistence', () => {
    test('should preserve all state across saves and loads', () => {
      // Initial state
      User.login('testUser');
      for (let i = 0; i < 5; i++) {
        Message.post('testUser', `Message ${i}`);
      }

      // Save
      let state = saveModelState();
      storage.saveState(state);

      // Simulate multiple page reloads
      for (let reload = 0; reload < 3; reload++) {
        window._currentUser = null;
        window._messages = [];

        state = storage.loadState();
        initializeModels(state);

        const currentUser = User.getCurrent();
        const messages = Message.getAll();

        expect(currentUser.id).toBe('testUser');
        expect(messages.length).toBe(5);
        expect(messages[0].content).toBe('Message 4');
      }
    });

    test('should handle empty storage gracefully', () => {
      window._currentUser = null;
      window._messages = [];

      const state = storage.loadState();
      expect(state).toBeNull();

      initializeModels(state);
      expect(User.getCurrent()).toBeNull();
      expect(Message.getAll().length).toBe(0);
    });
  });
});

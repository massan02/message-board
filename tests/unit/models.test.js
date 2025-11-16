/**
 * Models Module Unit Tests
 */

// Define User and Message classes for testing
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

describe('User Model', () => {
  beforeEach(() => {
    window._currentUser = null;
    window._messages = [];
  });

  describe('User.login()', () => {
    test('should create a user with valid login name', () => {
      const user = User.login('testUser');
      expect(user).toBeInstanceOf(User);
      expect(user.id).toBe('testUser');
    });

    test('should trim whitespace from login name', () => {
      const user = User.login('  testUser  ');
      expect(user.id).toBe('testUser');
    });

    test('should throw error for empty login name', () => {
      expect(() => {
        User.login('');
      }).toThrow('ログイン名は空にできません');
    });

    test('should throw error for whitespace-only login name', () => {
      expect(() => {
        User.login('   ');
      }).toThrow('ログイン名は空にできません');
    });

    test('should set current user', () => {
      const user = User.login('user1');
      expect(User.getCurrent()).toBe(user);
    });
  });

  describe('User.getCurrent()', () => {
    test('should return null when no user is logged in', () => {
      expect(User.getCurrent()).toBeNull();
    });

    test('should return current logged in user', () => {
      const user = User.login('user1');
      expect(User.getCurrent()).toBe(user);
      expect(User.getCurrent().id).toBe('user1');
    });

    test('should update when new user logs in', () => {
      User.login('user1');
      const user2 = User.login('user2');
      expect(User.getCurrent()).toBe(user2);
      expect(User.getCurrent().id).toBe('user2');
    });
  });
});

describe('Message Model', () => {
  beforeEach(() => {
    window._currentUser = null;
    window._messages = [];
  });

  describe('Message.post()', () => {
    test('should create a message with valid userId and content', () => {
      const message = Message.post('user1', 'Hello World');
      expect(message).toBeInstanceOf(Message);
      expect(message.id).toBe('user1');
      expect(message.content).toBe('Hello World');
    });

    test('should set timestamp when creating message', () => {
      const beforeTime = Date.now();
      const message = Message.post('user1', 'Hello');
      const afterTime = Date.now();

      expect(message.timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(message.timestamp).toBeLessThanOrEqual(afterTime);
    });

    test('should trim content whitespace', () => {
      const message = Message.post('user1', '  Hello  ');
      expect(message.content).toBe('Hello');
    });

    test('should throw error for empty userId', () => {
      expect(() => {
        Message.post('', 'Hello');
      }).toThrow('ユーザーIDは空にできません');
    });

    test('should throw error for empty content', () => {
      expect(() => {
        Message.post('user1', '');
      }).toThrow('メッセージは空にできません');
    });

    test('should throw error for whitespace-only content', () => {
      expect(() => {
        Message.post('user1', '   ');
      }).toThrow('メッセージは空にできません');
    });

    test('should add message to message list', () => {
      Message.post('user1', 'Message 1');
      const messages = Message.getAll();
      expect(messages.length).toBe(1);
      expect(messages[0].content).toBe('Message 1');
    });

    test('should add new messages to front of list', () => {
      Message.post('user1', 'Message 1');
      Message.post('user2', 'Message 2');
      const messages = Message.getAll();

      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe('Message 2');
      expect(messages[1].content).toBe('Message 1');
    });
  });

  describe('Message.getAll()', () => {
    test('should return empty array when no messages', () => {
      const messages = Message.getAll();
      expect(messages).toEqual([]);
    });

    test('should return all posted messages', () => {
      Message.post('user1', 'Message 1');
      Message.post('user2', 'Message 2');
      Message.post('user1', 'Message 3');

      const messages = Message.getAll();
      expect(messages.length).toBe(3);
    });

    test('should return messages in reverse chronological order', () => {
      Message.post('user1', 'First');
      Message.post('user2', 'Second');
      Message.post('user1', 'Third');

      const messages = Message.getAll();
      expect(messages[0].content).toBe('Third');
      expect(messages[1].content).toBe('Second');
      expect(messages[2].content).toBe('First');
    });

    test('should return messages with different user IDs', () => {
      Message.post('user1', 'User1 message');
      Message.post('user2', 'User2 message');
      Message.post('user3', 'User3 message');

      const messages = Message.getAll();
      expect(messages[0].id).toBe('user3');
      expect(messages[1].id).toBe('user2');
      expect(messages[2].id).toBe('user1');
    });
  });

  describe('Message.enforceLimit()', () => {
    test('should not delete messages when count is 10 or less', () => {
      for (let i = 0; i < 10; i++) {
        Message.post('user', `Message ${i}`);
      }
      expect(Message.getAll().length).toBe(10);
    });

    test('should delete oldest message when exceeding 10', () => {
      for (let i = 0; i < 11; i++) {
        Message.post('user', `Message ${i}`);
      }
      const messages = Message.getAll();
      expect(messages.length).toBe(10);
      expect(messages[messages.length - 1].content).toBe('Message 1');
    });

    test('should maintain max 10 messages with multiple posts', () => {
      // Post 15 messages
      for (let i = 0; i < 15; i++) {
        Message.post('user', `Message ${i}`);
      }

      const messages = Message.getAll();
      expect(messages.length).toBe(10);
      expect(messages[0].content).toBe('Message 14');
      expect(messages[9].content).toBe('Message 5');
    });

    test('should automatically enforce limit on post', () => {
      for (let i = 0; i < 12; i++) {
        Message.post('user', `Message ${i}`);
      }
      expect(Message.getAll().length).toBe(10);
    });
  });

  describe('Message.clearAll()', () => {
    test('should clear all messages', () => {
      Message.post('user1', 'Message 1');
      Message.post('user2', 'Message 2');
      expect(Message.getAll().length).toBe(2);

      Message.clearAll();
      expect(Message.getAll().length).toBe(0);
    });
  });
});

describe('Model Integration', () => {
  beforeEach(() => {
    window._currentUser = null;
    window._messages = [];
  });

  describe('initializeModels()', () => {
    test('should initialize user from state', () => {
      const state = {
        userId: 'testUser',
        messages: []
      };

      initializeModels(state);
      expect(User.getCurrent()).toBeDefined();
      expect(User.getCurrent().id).toBe('testUser');
    });

    test('should initialize messages from state', () => {
      const state = {
        userId: 'testUser',
        messages: [
          { id: 'user1', content: 'Message 1', timestamp: 2000 },
          { id: 'user2', content: 'Message 2', timestamp: 1000 }
        ]
      };

      initializeModels(state);
      const messages = Message.getAll();
      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe('Message 1');
      expect(messages[1].content).toBe('Message 2');
    });

    test('should handle null state', () => {
      initializeModels(null);
      expect(User.getCurrent()).toBeNull();
      expect(Message.getAll().length).toBe(0);
    });
  });

  describe('saveModelState()', () => {
    test('should return state with userId and empty messages', () => {
      User.login('testUser');
      const state = saveModelState();

      expect(state.userId).toBe('testUser');
      expect(state.messages).toEqual([]);
    });

    test('should return state with userId and messages', () => {
      User.login('user1');
      Message.post('user1', 'Message 1');
      Message.post('user2', 'Message 2');

      const state = saveModelState();

      expect(state.userId).toBe('user1');
      expect(state.messages.length).toBe(2);
      expect(state.messages[0].content).toBe('Message 2');
      expect(state.messages[1].content).toBe('Message 1');
    });

    test('should preserve message timestamps', () => {
      User.login('user1');
      const msg = Message.post('user1', 'Test');
      const state = saveModelState();

      expect(state.messages[0].timestamp).toBe(msg.timestamp);
    });
  });
});

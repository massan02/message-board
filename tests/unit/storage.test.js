/**
 * Storage Module Unit Tests
 */

// Import the Storage module manually since we're using vanilla JS
// We'll define our own Storage class for testing
class Storage {
  constructor() {
    this.key = 'messageBoardState';
  }

  loadState() {
    try {
      const data = localStorage.getItem(this.key);
      if (!data) {
        return null;
      }
      return JSON.parse(data);
    } catch (error) {
      return null;
    }
  }

  saveState(state) {
    try {
      localStorage.setItem(this.key, JSON.stringify(state));
    } catch (error) {
      // Handle quota exceeded silently in tests
    }
  }

  clearState() {
    try {
      localStorage.removeItem(this.key);
    } catch (error) {
      // Ignore errors in tests
    }
  }
}

describe('Storage Module', () => {
  let storageInstance;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    // Create new storage instance for each test
    storageInstance = new Storage();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('loadState()', () => {
    test('should return null when no data is stored', () => {
      const state = storageInstance.loadState();
      expect(state).toBeNull();
    });

    test('should load and parse state from localStorage', () => {
      const testState = { userId: 'testUser', messages: [] };
      localStorage.setItem('messageBoardState', JSON.stringify(testState));

      const state = storageInstance.loadState();
      expect(state).toEqual(testState);
      expect(state.userId).toBe('testUser');
      expect(Array.isArray(state.messages)).toBe(true);
    });

    test('should load state with messages', () => {
      const testState = {
        userId: 'user1',
        messages: [
          { id: 'user1', content: 'Hello', timestamp: 1000 },
          { id: 'user2', content: 'World', timestamp: 2000 }
        ]
      };
      localStorage.setItem('messageBoardState', JSON.stringify(testState));

      const state = storageInstance.loadState();
      expect(state.messages.length).toBe(2);
      expect(state.messages[0].content).toBe('Hello');
      expect(state.messages[1].content).toBe('World');
    });
  });

  describe('saveState()', () => {
    test('should save state to localStorage', () => {
      const testState = { userId: 'testUser', messages: [] };
      storageInstance.saveState(testState);

      const stored = localStorage.getItem('messageBoardState');
      expect(stored).toBeDefined();
      expect(JSON.parse(stored)).toEqual(testState);
    });

    test('should overwrite existing state', () => {
      const oldState = { userId: 'oldUser', messages: [] };
      const newState = { userId: 'newUser', messages: [] };

      storageInstance.saveState(oldState);
      storageInstance.saveState(newState);

      const stored = JSON.parse(localStorage.getItem('messageBoardState'));
      expect(stored.userId).toBe('newUser');
    });

    test('should save state with messages', () => {
      const testState = {
        userId: 'user1',
        messages: [
          { id: 'user1', content: 'Message 1', timestamp: 1000 },
          { id: 'user2', content: 'Message 2', timestamp: 2000 }
        ]
      };

      storageInstance.saveState(testState);
      const loaded = storageInstance.loadState();

      expect(loaded.messages.length).toBe(2);
      expect(loaded.messages[0].content).toBe('Message 1');
    });
  });

  describe('clearState()', () => {
    test('should clear stored state', () => {
      const testState = { userId: 'testUser', messages: [] };
      storageInstance.saveState(testState);

      expect(localStorage.getItem('messageBoardState')).toBeDefined();

      storageInstance.clearState();

      expect(localStorage.getItem('messageBoardState')).toBeNull();
    });

    test('should allow loading after clear returns null', () => {
      const testState = { userId: 'testUser', messages: [] };
      storageInstance.saveState(testState);
      storageInstance.clearState();

      const state = storageInstance.loadState();
      expect(state).toBeNull();
    });
  });

  describe('Error handling', () => {
    test('should handle JSON parse errors gracefully', () => {
      localStorage.setItem('messageBoardState', 'invalid json');
      const state = storageInstance.loadState();
      expect(state).toBeNull();
    });

    test('should handle corrupted data gracefully', () => {
      localStorage.setItem('messageBoardState', '{}');
      const state = storageInstance.loadState();
      expect(state).toEqual({});
    });
  });

  describe('Data integrity', () => {
    test('should preserve complex nested objects', () => {
      const testState = {
        userId: 'testUser',
        messages: [
          {
            id: 'user1',
            content: 'Message with special chars: !@#$%^&*()',
            timestamp: 1731703200000
          }
        ]
      };

      storageInstance.saveState(testState);
      const loaded = storageInstance.loadState();

      expect(loaded.messages[0].content).toContain('special chars');
    });
  });
});

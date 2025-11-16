/**
 * Storage Module
 * ローカルストレージの抽象化層
 */

class Storage {
  constructor() {
    this.key = 'messageBoardState';
  }

  /**
   * ローカルストレージからデータを読み込む
   * @returns {Object|null} { userId, messages } または null
   */
  loadState() {
    try {
      const data = localStorage.getItem(this.key);
      if (!data) {
        return null;
      }
      return JSON.parse(data);
    } catch (error) {
      console.error('Failed to load state from localStorage:', error);
      return null;
    }
  }

  /**
   * ローカルストレージにデータを保存
   * @param {Object} state - { userId, messages }
   * @returns {void}
   */
  saveState(state) {
    try {
      localStorage.setItem(this.key, JSON.stringify(state));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.error('LocalStorage quota exceeded:', error);
      } else {
        console.error('Failed to save state to localStorage:', error);
      }
    }
  }

  /**
   * ローカルストレージをクリア（テスト用）
   * @returns {void}
   */
  clearState() {
    try {
      localStorage.removeItem(this.key);
    } catch (error) {
      console.error('Failed to clear state from localStorage:', error);
    }
  }
}

// グローバルインスタンス
const storage = new Storage();

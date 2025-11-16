# モデルコントラクト

**Module**: `src/models.js`
**Purpose**: ユーザー・メッセージのビジネスロジック管理
**Status**: API Design

## 概要

models.js はアプリケーションのコアロジックを担当します。ユーザーのログイン、メッセージの投稿・取得、メッセージの上限管理を実装します。

## User オブジェクト

### User.login(loginName)

ユーザーをログインさせます。

```javascript
function User.login(loginName) {
  // 入力: string (非空)
  // 戻り値: User オブジェクト
  // エラー時: Exception をスロー
}
```

**パラメータ**:
- `loginName`: ユーザーのログイン名（文字列）

**動作**:
- loginName が空でないことを確認（trim 後）
- ログイン名をメモリに保存
- ローカルストレージに userId を保存
- 前のメッセージ履歴は保持

**戻り値**:
```javascript
{ id: "ひろし" }
```

**テスト受け入れ条件**:
- ✅ 有効なログイン名で User オブジェクトが返される
- ✅ loginName が空の場合、例外をスロー
- ✅ loginName がホワイトスペースのみの場合、例外をスロー
- ✅ ログイン後、User.getCurrent() で同じユーザーが返される
- ✅ 同じ loginName で複数回ログイン可能

---

### User.getCurrent()

現在ログイン済みのユーザーを返します。

```javascript
function User.getCurrent() {
  // 戻り値: User オブジェクト | null
}
```

**動作**:
- メモリ内の userId を確認
- userId がある場合、User オブジェクトを返す
- ない場合は null を返す

**テスト受け入れ条件**:
- ✅ ログイン前は null を返す
- ✅ ログイン後は User オブジェクトを返す
- ✅ ログイン名が保持される

---

## Message オブジェクト

### Message.post(userId, content)

メッセージを投稿します。

```javascript
function Message.post(userId, content) {
  // 入力: userId (string), content (string, 非空)
  // 戻り値: Message オブジェクト
  // エラー時: Exception をスロー
}
```

**パラメータ**:
- `userId`: 投稿者のユーザーID
- `content`: メッセージ本文（非空）

**動作**:
- content が空でないことを確認（trim 後）
- content が空の場合、例外をスロー
- 新規メッセージオブジェクトを作成（id, content, timestamp）
- timestamp は現在の UNIX ミリ秒
- メッセージをメモリ内の messages 配列に追加（先頭）
- Message.enforceLimit() を自動的に呼び出し
- ローカルストレージに保存

**戻り値**:
```javascript
{
  id: "ひろし",
  content: "こんにちは",
  timestamp: 1731703200000
}
```

**テスト受け入れ条件**:
- ✅ 有効なメッセージが投稿できる
- ✅ content が空の場合、例外をスロー
- ✅ content がホワイトスペースのみの場合、例外をスロー
- ✅ 投稿したメッセージが Message.getAll() で最初に返される
- ✅ timestamp が現在時刻に近い
- ✅ 投稿後、ローカルストレージに保存される

---

### Message.getAll()

すべてのメッセージを新順で返します。

```javascript
function Message.getAll() {
  // 戻り値: Message[] (新順)
}
```

**動作**:
- メモリ内の messages 配列を返す
- 配列は timestamp 降順（新しい順）
- messages がない場合、空配列を返す

**テスト受け入れ条件**:
- ✅ メッセージが投稿されていない場合、空配列を返す
- ✅ 複数メッセージがある場合、timestamp 降順で返される
- ✅ 返された配列の最初のメッセージが最新

---

### Message.enforceLimit()

メッセージ数を最大 10 個に制限します。

```javascript
function Message.enforceLimit() {
  // 戻り値: void
}
```

**動作**:
- メッセージ数が 10 を超える場合、末尾（最古）を削除
- メッセージ数が 10 以下の場合、何もしない
- ローカルストレージに保存

**テスト受け入れ条件**:
- ✅ メッセージが 10 個以下の場合、変化なし
- ✅ メッセージが 11 個の場合、1 個削除されて 10 個に
- ✅ メッセージが 20 個の場合、最古の 10 個が削除される
- ✅ 削除後、最新の 10 個のみ保持される

---

## エラーハンドリング

| エラー | 発生条件 | 対応 |
|-------|--------|------|
| ValidationError | loginName が空 | Exception をスロー |
| ValidationError | content が空 | Exception をスロー |
| StorageError | ローカルストレージ保存失敗 | Exception をスロー |

---

## 状態管理

models.js はメモリ内に以下の状態を保持します：

```javascript
// グローバル状態（モジュール内）
let currentUser = null; // { id: string } | null
let messages = [];      // Message[] (timestamp 降順)
```

- アプリケーション起動時に storage.loadState() から復元
- ユーザー操作によって更新
- 毎回の変更後に storage.saveState() で永続化

---

## 使用例

```javascript
// ユーザーログイン
const user = User.login("ひろし");
console.log(user.id); // "ひろし"

// メッセージ投稿
const msg = Message.post("ひろし", "こんにちは");
console.log(msg.content); // "こんにちは"

// メッセージ一覧取得
const messages = Message.getAll();
console.log(messages.length); // 1

// メッセージ上限チェック
for (let i = 0; i < 15; i++) {
  Message.post("ひろし", `メッセージ ${i}`);
}
const allMessages = Message.getAll();
console.log(allMessages.length); // 10（enforceLimit により制限）
```

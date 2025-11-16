# UI コントラクト

**Module**: `src/ui.js`
**Purpose**: DOM 操作と画面表示の管理
**Status**: API Design

## 概要

ui.js はユーザーインターフェースの描画を担当します。ログイン画面、メッセージボード画面の表示・更新、エラーメッセージの表示を実装します。

## 関数定義

### showLoginScreen()

ログイン画面を表示します。

```javascript
function showLoginScreen() {
  // 戻り値: void
}
```

**DOM 構造**:
```html
<div id="app">
  <div id="login-screen">
    <h1>メッセージボード</h1>
    <p>あなたのログイン名を入力してください。</p>
    <input id="login-input" type="text" placeholder="ログイン名">
    <button id="login-button">送信</button>
    <div id="login-error" style="display: none; color: red;"></div>
  </div>
</div>
```

**動作**:
- `#app` 内に login-screen を表示
- message-board が存在する場合は非表示にする
- `#login-input` フォーカス設定
- `#login-button` に click イベントハンドラを設定（app.js で実装）
- エラーメッセージエリアを初期化（非表示）

**テスト受け入れ条件**:
- ✅ ログイン画面の HTML が DOM に挿入される
- ✅ メッセージボード画面が隠される（display: none）
- ✅ ログイン入力欄が表示される
- ✅ 送信ボタンが表示される

---

### showMessageBoard(userId, messages)

メッセージボード画面を表示します。

```javascript
function showMessageBoard(userId, messages) {
  // 入力: userId (string), messages (Message[])
  // 戻り値: void
}
```

**パラメータ**:
- `userId`: 現在のユーザー ID
- `messages`: 表示するメッセージ配列（新順）

**DOM 構造**:
```html
<div id="app">
  <div id="message-board">
    <h1>メッセージボード</h1>
    <p>ID: <strong id="current-user-id">[userId]</strong></p>

    <div id="message-list">
      <!-- メッセージが動的に挿入される -->
      <div class="message-item">
        <strong>ID: [userId]</strong>
        <p>[content]</p>
      </div>
    </div>

    <p>※メッセージは最大10個まで保管されます。</p>

    <input id="message-input" type="text" placeholder="メッセージを入力してください">
    <button id="send-button">送信</button>
    <div id="message-error" style="display: none; color: red;"></div>
  </div>
</div>
```

**動作**:
- login-screen を非表示にする
- `#current-user-id` に userId を表示
- `#message-list` をクリア
- messages 配列をループして、各メッセージを DOM に挿入
  - 形式: `<div class="message-item"><strong>ID: [id]</strong><p>[content]</p></div>`
- `#send-button` に click イベントハンドラを設定（app.js で実装）
- エラーメッセージエリアを初期化（非表示）
- メッセージが 10 個の場合、注釈を表示

**テスト受け入れ条件**:
- ✅ メッセージボード画面の HTML が DOM に挿入される
- ✅ ログイン画面が隠される
- ✅ userId が「ID:」の横に表示される
- ✅ 複数メッセージがすべて表示される
- ✅ メッセージが新順（降順）で表示される
- ✅ 新しいメッセージが一番上に表示される

---

### showError(message)

エラーメッセージを表示します。

```javascript
function showError(message) {
  // 入力: message (string)
  // 戻り値: void
}
```

**パラメータ**:
- `message`: 表示するエラーメッセージテキスト

**動作**:
- 現在表示中の画面を判定（login-screen or message-board）
- 対応するエラー表示エリアにメッセージを設定
- エラーエリアを表示（display を解除）
- 約 3 秒後に自動非表示（オプション）

**予期されるエラーメッセージ**:
- "ログイン名を入力してください"
- "メッセージを入力してください"

**テスト受け入れ条件**:
- ✅ ログイン画面でエラーメッセージが表示される
- ✅ メッセージボード画面でエラーメッセージが表示される
- ✅ エラーメッセージが赤色で表示される
- ✅ エラーメッセージが画面に残る（または自動消去）

---

### clearInput()

入力欄をクリアします。

```javascript
function clearInput() {
  // 戻り値: void
}
```

**動作**:
- 現在表示中の画面を判定
- ログイン画面の場合: `#login-input` をクリア
- メッセージボード画面の場合: `#message-input` をクリア

**テスト受け入れ条件**:
- ✅ ログイン入力欄がクリアされる
- ✅ メッセージ入力欄がクリアされる

---

## スタイルガイドライン

### CSS クラス

| クラス | 用途 |
|-------|------|
| `.message-item` | メッセージの各行 |
| `.error` | エラーメッセージ（オプション） |
| `.hidden` | 非表示要素 |

### 色

- エラーメッセージ: red または #ff0000
- 背景: white または light gray
- テキスト: black または dark gray

### UI エレメント

| エレメント | ID | 説明 |
|-----------|----|----|
| アプリケーションコンテナ | app | ルートコンテナ |
| ログイン画面 | login-screen | ログイン画面 |
| ログイン入力欄 | login-input | ログイン名入力 |
| ログイン送信 | login-button | ログイン送信ボタン |
| ログインエラー | login-error | ログイン画面エラー表示 |
| メッセージボード | message-board | メッセージボード画面 |
| 現在のユーザー | current-user-id | ユーザー ID 表示 |
| メッセージリスト | message-list | メッセージ一覧 |
| メッセージ入力 | message-input | メッセージ入力欄 |
| 送信ボタン | send-button | メッセージ送信ボタン |
| メッセージエラー | message-error | メッセージ画面エラー表示 |

---

## 使用例

```javascript
// ログイン画面を表示
ui.showLoginScreen();

// メッセージボード画面を表示
const messages = [
  { id: "ひろし", content: "こんにちは", timestamp: 1731703200000 },
  { id: "太郎", content: "こんばんは", timestamp: 1731703210000 }
];
ui.showMessageBoard("ひろし", messages);

// エラーを表示
ui.showError("ログイン名を入力してください");

// 入力欄をクリア
ui.clearInput();
```

---

## イベント統合（app.js で実装）

ui.js 自体はイベントハンドラを含みません。app.js が以下のイベントを設定します：

```javascript
// ログイン送信
document.getElementById('login-button').addEventListener('click', () => {
  const loginName = document.getElementById('login-input').value;
  app.handleLogin(loginName);
});

// メッセージ送信
document.getElementById('send-button').addEventListener('click', () => {
  const content = document.getElementById('message-input').value;
  app.handlePostMessage(content);
});
```

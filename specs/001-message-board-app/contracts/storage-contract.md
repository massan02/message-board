# ストレージコントラクト

**Module**: `src/storage.js`
**Purpose**: ローカルストレージの読み書きを管理
**Status**: API Design

## 概要

storage.js はブラウザのローカルストレージを抽象化し、アプリケーション状態の永続化を担当します。

## インターフェース定義

### loadState()

ローカルストレージからアプリケーション状態を読み込みます。

```javascript
function loadState() {
  // 戻り値: { userId: string | null, messages: Message[] } または null
  // エラー時: Exception をスロー
}
```

**戻り値の形式**:
```json
{
  "userId": "ひろし",
  "messages": [
    {
      "id": "ひろし",
      "content": "こんにちは",
      "timestamp": 1731703200000
    }
  ]
}
```

**動作**:
- ローカルストレージの `state` キーから JSON を読み込み
- データがない場合は `null` を返す
- JSON パースエラーの場合は例外をスロー

**テスト受け入れ条件**:
- ✅ ローカルストレージにデータがある場合、正しい形式で返す
- ✅ ローカルストレージにデータがない場合、`null` を返す
- ✅ 不正な JSON の場合、例外をスロー

---

### saveState(state)

アプリケーション状態をローカルストレージに保存します。

```javascript
function saveState(state) {
  // 入力: { userId: string | null, messages: Message[] }
  // 戻り値: void
  // エラー時: Exception をスロー
}
```

**パラメータ**:
- `state`: ローカルストレージに保存する状態オブジェクト

**動作**:
- state を JSON 文字列に変換
- ローカルストレージの `state` キーに保存
- ストレージが満杯の場合は例外をスロー

**テスト受け入れ条件**:
- ✅ 有効な state オブジェクトを保存でき、再度 loadState() で読み込める
- ✅ ローカルストレージが満杯の場合、QuotaExceededError をスロー
- ✅ null や undefined の userId でも正しく保存される

---

### clearState()

ローカルストレージをクリアします（テスト用）。

```javascript
function clearState() {
  // 戻り値: void
}
```

**動作**:
- ローカルストレージの `state` キーを削除
- テスト時のセットアップ/ティアダウン用

**テスト受け入れ条件**:
- ✅ clearState() 後、loadState() が `null` を返す

---

## エラーハンドリング

| エラー | 発生条件 | 対応 |
|-------|--------|------|
| JSON ParsingError | 不正な JSON がストレージにある | Exception をスロー |
| QuotaExceededError | ローカルストレージが満杯 | Exception をスロー |
| SecurityError | クロスオリジンアクセス（ブラウザ設定） | Exception をスロー |

---

## 実装のポイント

1. **キー名固定**: `state` をキーとして使用
2. **JSON 形式**: JSON.parse/stringify を使用
3. **null チェック**: `getItem()` が null を返す場合を処理
4. **例外スロー**: エラーは上位層（app.js）に報告

---

## 使用例

```javascript
// 状態を読み込む
let state = storage.loadState();
if (!state) {
  state = { userId: null, messages: [] };
}

// 状態を更新・保存
state.userId = "ひろし";
storage.saveState(state);

// テスト後クリア
storage.clearState();
```

# データモデル定義

**Feature**: Message Board App
**Date**: 2025-11-16

## ローカルストレージスキーマ

### ルートオブジェクト

ローカルストレージの `state` キーに保存される JSON オブジェクト

```json
{
  "userId": "string",
  "messages": [
    { "id": "string", "content": "string", "timestamp": "number" }
  ]
}
```

### エンティティ定義

#### User

ユーザーはログイン名で識別されます。ローカルストレージに永続化されます。

| 属性 | 型 | 制約 | 説明 |
|-----|----|----|------|
| `id` (userId として保存) | string | 必須、空でない、ユニーク | ユーザーを識別するログイン名 |

**例**:
```json
{ "userId": "ひろし" }
```

#### Message

メッセージは投稿者ID、内容、タイムスタンプで構成されます。

| 属性 | 型 | 制約 | 説明 |
|-----|----|----|------|
| `id` | string | 必須、空でない | メッセージの投稿者ユーザーID |
| `content` | string | 必須、空でない | メッセージの本文 |
| `timestamp` | number | 必須、0以上 | UNIX タイムスタンプ（ミリ秒）。新しいメッセージほど値が大きい |

**例**:
```json
{
  "id": "ひろし",
  "content": "おはようございます",
  "timestamp": 1731703200000
}
```

### 制約

- **メッセージ最大数**: 10個
- **順序**: メッセージ配列は timestamp の降順（新しい順）で並ぶ
- **FIFO 削除**: 11個目のメッセージ投稿時に、最初の（最も古い）メッセージが削除される

### 状態遷移

1. **初期状態**: `{ userId: null, messages: [] }`
2. **ログイン後**: `{ userId: "入力したログイン名", messages: [] }`
3. **メッセージ投稿**: messages 配列に新規メッセージを追加（先頭）
4. **メッセージ超過**: 11個以上の場合、配列の最後（最古）を削除

### 検証ルール

#### User.login(loginName)

- `loginName` は string 型
- `loginName` は空文字列ではない（trim 後も）
- 同じ loginName で複数回 login 可能（セッション替わり）

#### Message.post(userId, content)

- `userId` は string 型、空でない
- `content` は string 型
- `content` は空文字列ではない（trim 後も）
- timestamp は現在の UNIX ミリ秒
- メッセージ投稿後、自動的に enforceLimit() が呼ばれる

#### Message.enforceLimit()

- メッセージ配列の長さが 10 を超える場合、末尾を削除
- 配列は常に timestamp 降順を保つ

### JSON スキーマ（Reference）

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "userId": {
      "type": ["string", "null"],
      "minLength": 1
    },
    "messages": {
      "type": "array",
      "maxItems": 10,
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1
          },
          "content": {
            "type": "string",
            "minLength": 1
          },
          "timestamp": {
            "type": "integer",
            "minimum": 0
          }
        },
        "required": ["id", "content", "timestamp"],
        "additionalProperties": false
      }
    }
  },
  "required": ["userId", "messages"],
  "additionalProperties": false
}
```

---

詳細な API コントラクトは plan.md の「API/Contract 仕様」を参照してください。

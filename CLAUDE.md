# CLAUDE.md

このファイルは Claude Code（claude.ai/code）がこのリポジトリでコードを操作する際のガイダンスを提供します。

## 対応言語

- 日本語ですべて回答してください
- ドキュメント等も日本語で作成してください

---

## プロジェクト概要

**メッセージボードアプリ**：バニラJavaScript（フレームワークなし）で構築されたシングルページアプリケーション（SPA）

**技術スタック**：
- JavaScript ES2015+、HTML5、CSS3
- Jest：テスト駆動開発（TDD）
- ローカルストレージ：データ永続化
- モダンブラウザ対応（Chrome、Firefox、Safari、Edge）

---

## アーキテクチャ

### モジュール分離設計

プロジェクトは責務を明確に分離した4つのメインモジュールで構成：

1. **storage.js**：ローカルストレージの読み書き抽象化（JSON保存・復元）
2. **models.js**：ユーザー・メッセージのビジネスロジック（User、Messageクラス）
3. **ui.js**：DOM操作・画面表示・更新ロジック
4. **app.js**：イベント駆動で上記モジュールを統合（メイン統合ロジック）

### データフロー

```
ユーザー操作（クリック、入力）
  ↓
DOM イベント（app.js）
  ↓
models.js（ビジネスロジック）
  ↓
storage.js（ローカルストレージ読み書き）+ ui.js（画面更新）
```

### データモデル（ローカルストレージスキーマ）

```json
{
  "userId": "ユーザーが入力したログイン名",
  "messages": [
    {
      "id": "投稿者のユーザーID",
      "content": "メッセージの内容",
      "timestamp": 1731703200000
    }
  ]
}
```

**制約**：
- `messages` 配列は最大10個（11個目で最古メッセージを自動削除）
- 新しい順（タイムスタンプ降順）で保存

---

## ディレクトリ構造

```
message-board/
├── src/
│   ├── index.html       # HTMLエントリーポイント（ログイン→メッセージボード画面）
│   ├── styles.css       # 全体のスタイル
│   ├── app.js           # メイン統合ロジック（イベントハンドリング、画面遷移）
│   ├── models.js        # ビジネスロジック（User、Messageクラス）
│   ├── storage.js       # ローカルストレージ抽象化
│   └── ui.js            # DOM操作・画面表示ロジック
├── tests/
│   ├── unit/
│   │   ├── storage.test.js      # storage.js の単体テスト
│   │   ├── models.test.js       # models.js の単体テスト
│   │   └── ui.test.js           # ui.js の単体テスト
│   └── integration/
│       └── app.test.js          # app.js の統合テスト
├── .specify/            # Specify ツール設定・ドキュメント
├── specs/               # 仕様書・設計ドキュメント
├── package.json         # Jest 依存関係
├── jest.config.js       # Jest 設定
└── CLAUDE.md            # このファイル
```

---

## 開発コマンド

### セットアップ
```bash
npm install      # Jest等の依存関係インストール
```

### テスト
```bash
npm test                    # すべてのテスト実行
npm test -- --watch        # ウォッチモード（ファイル変更時に再実行）
npm test storage.test.js    # 特定のテストファイルのみ実行
npm test -- --coverage      # カバレッジレポート生成
```

### 開発サーバー
```bash
npx http-server src         # 簡易開発サーバー起動（http://localhost:8080）
```

---

## テスト戦略

**TDD（テスト駆動開発）ベース**：

1. **単体テスト**（`tests/unit/`）：
   - `storage.test.js`：CRUD操作、JSON保存復元
   - `models.test.js`：User/Messageクラス、ビジネスロジック
   - `ui.test.js`：DOM操作、画面更新

2. **統合テスト**（`tests/integration/`）：
   - `app.test.js`：ユーザー操作から画面更新までのE2E的テスト

3. **カバレッジ目標**：>80%

---

## 機能要件

### P1（優先度高）
- **ログイン**：ユーザーが入力したログイン名をローカルストレージに保存
- **メッセージ投稿**：テキスト入力からメッセージを投稿
- **メッセージ履歴表示**：投稿者IDと共にメッセージを新順で表示

### P2（優先度中）
- **メッセージ上限管理**：最大10個まで保管、11個目で最古メッセージ自動削除（FIFO）

---

## 重要な開発パターン

### モジュール内の責務分離
各モジュールは単一責任原則（SRP）に従う：
- **storage.js**：ローカルストレージへのアクセスのみ
- **models.js**：ビジネスロジック（メッセージの追加、ユーザー管理）のみ
- **ui.js**：DOM操作と表示更新のみ
- **app.js**：上記モジュール間の連携（調整）のみ

### テスト時の考慮事項
- storage.js のテスト：localStorage をモック化（jest.mock またはクラス継承）
- ui.js のテスト：JSDOM で実際の DOM を操作
- app.js のテスト：models と ui の統合動作を確認
- 簡潔に回答すること
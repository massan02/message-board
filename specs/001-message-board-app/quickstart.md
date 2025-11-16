# クイックスタートガイド

**Feature**: Message Board App
**Date**: 2025-11-16

## プロジェクト概要

メッセージボードアプリはバニラ JavaScript で実装されたシンプルな Web アプリケーションです。フレームワークに依存せず、ローカルストレージを使用してデータを永続化します。

## セットアップ手順

### 前提条件

- Node.js 14 以上
- npm または yarn
- モダンブラウザ（Chrome, Firefox, Safari, Edge）

### インストール

```bash
# プロジェクトルートに移動
cd /path/to/message-board

# 依存関係をインストール（Jest テストフレームワーク）
npm install

# または
yarn install
```

### ディレクトリ構成

```
message-board/
├── src/
│   ├── index.html      # アプリケーション HTML
│   ├── styles.css      # スタイルシート
│   ├── app.js          # メイン アプリケーションロジック
│   ├── models.js       # ユーザー・メッセージモデル
│   ├── storage.js      # ローカルストレージ管理
│   └── ui.js           # UI 更新ロジック
├── tests/
│   ├── unit/           # 単体テスト
│   └── integration/    # 統合テスト
├── package.json        # 依存関係定義
├── jest.config.js      # Jest 設定
└── README.md           # プロジェクト README
```

## 開発ワークフロー

### テストの実行

```bash
# すべてのテストを実行
npm test

# 特定のテストファイルを実行
npm test tests/unit/models.test.js

# ウォッチモード（ファイル変更時に自動実行）
npm test -- --watch
```

### アプリケーションの起動

```bash
# ブラウザで src/index.html を開く
# または、簡易サーバーを起動
npx http-server src
```

ブラウザで `http://localhost:8080` を開きます。

## 機能の使い方

### ログイン

1. アプリを起動すると、ログイン画面が表示されます
2. ログイン名を入力してください（例：「ひろし」）
3. 「送信」ボタンをクリック
4. メッセージボード画面へ遷移します

**注意**: ローカルストレージに保存されるため、ブラウザを閉じても次回起動時に自動ログイン状態になります

### メッセージの投稿

1. メッセージボード画面で、テキスト入力欄にメッセージを入力
2. 「送信」ボタンをクリック
3. メッセージが画面上部に表示されます

### メッセージの表示

- 投稿されたすべてのメッセージが「ID: [ログイン名] / Message: [内容]」の形式で表示
- 最新のメッセージが一番上に表示される

### メッセージの上限管理

- メッセージは最大 10 個まで保管
- 11 個目のメッセージ投稿時に、最も古いメッセージが自動削除

## API / モジュール仕様

詳細は plan.md の「Phase 1: Design & Contracts」を参照してください。

### storage.js（ローカルストレージ管理）

```javascript
// ローカルストレージからデータを読み込む
const state = storage.loadState();

// ローカルストレージにデータを保存
storage.saveState({ userId: "ひろし", messages: [...] });

// ストレージをクリア（テスト用）
storage.clearState();
```

### models.js（ビジネスロジック）

```javascript
// ユーザーのログイン
const user = User.login("ひろし");

// 現在のユーザーを取得
const currentUser = User.getCurrent();

// メッセージを投稿
const message = Message.post("ひろし", "こんにちは");

// すべてのメッセージを取得
const messages = Message.getAll();

// メッセージ数が 10 を超えた場合、古いものを削除
Message.enforceLimit();
```

### ui.js（UI 更新）

```javascript
// ログイン画面を表示
ui.showLoginScreen();

// メッセージボード画面を表示
ui.showMessageBoard("ひろし", messages);

// エラーメッセージを表示
ui.showError("ログイン名を入力してください");

// 入力欄をクリア
ui.clearInput();
```

### app.js（統合）

- ユーザー操作（ボタンクリック等）のイベントハンドリング
- models と ui、storage の連携
- 画面遷移の管理

## トラブルシューティング

### メッセージが保存されない

**原因**: ブラウザのローカルストレージが無効
**解決**: ブラウザの設定でローカルストレージを有効にしてください

### 前回のメッセージが表示されない

**原因**: ブラウザのキャッシュがクリアされた、または新しいブラウザ/シークレットモードで開いた
**解決**: ローカルストレージに依存しているため、別のブラウザでは別のデータになります

### テストが失敗する

1. `npm install` で依存関係を再インストール
2. `npm test` で全テストを再実行
3. エラーメッセージを確認し、該当するモジュールの実装を確認

## 次のステップ

実装の詳細なタスク分解は `/speckit.tasks` コマンドで生成されます。

- **Phase 1（P1）**: ログイン、メッセージ投稿、履歴表示
- **Phase 2（P2）**: メッセージ上限管理

---

詳細な API コントラクトと仕様については、以下のファイルを参照してください：

- [data-model.md](./data-model.md) - データモデル定義
- [plan.md](./plan.md) - 実装計画
- [spec.md](./spec.md) - 機能仕様

# Message Board App

バニラ JavaScript で構築したシンプルなメッセージボードアプリです。フレームワークを使わず、ローカルストレージでデータを永続化します。

## 機能

- **ユーザーログイン**：ログイン名を入力してメッセージボードにアクセス
- **メッセージ投稿**：リアルタイムでメッセージを投稿
- **メッセージ履歴**：投稿したメッセージはローカルストレージに保存され、リロード後も保持
- **メッセージ上限管理**：メッセージは最大10個まで保管、11個以上で古い順に削除（FIFO）

## 技術スタック

- **フロントエンド**：バニラ JavaScript (ES2015+)、HTML5、CSS3
- **テスト**：Jest
- **ストレージ**：ブラウザローカルストレージ
- **ブラウザサポート**：Chrome、Firefox、Safari、Edge（最新）

## インストール

```bash
npm install
```

## 開発と実行

### テスト実行

```bash
# すべてのテスト実行
npm test

# ウォッチモード（ファイル変更時に自動実行）
npm test -- --watch

# テストカバレッジ確認
npm test -- --coverage
```

### 開発サーバー起動

```bash
npx http-server src
```

ブラウザで `http://localhost:8080` にアクセスしてアプリを使用できます。

## アーキテクチャ

### モジュール構成

```
src/
├── index.html      # HTML エントリーポイント
├── styles.css      # スタイル定義
├── storage.js      # ローカルストレージ抽象化
├── models.js       # ビジネスロジック（User・Message）
├── ui.js           # DOM操作・画面表示
└── app.js          # イベント統合・画面遷移
```

### データフロー

```
ユーザー操作
  ↓
DOM イベント（app.js）
  ↓
Models（ビジネスロジック）
  ↓
Storage（ローカルストレージ）+ UI（画面更新）
```

### ローカルストレージスキーマ

```json
{
  "userId": "ユーザーのログイン名",
  "messages": [
    {
      "id": "投稿者のユーザーID",
      "content": "メッセージの内容",
      "timestamp": 1731703200000
    }
  ]
}
```

## 使い方

### 1. ログイン

1. アプリを起動するとログイン画面が表示されます
2. ログイン名を入力して「ログイン」をクリック
3. メッセージボード画面が表示されます

### 2. メッセージ投稿

1. メッセージ入力欄にテキストを入力
2. 「投稿」ボタンをクリック
3. メッセージがメッセージリストの一番上に表示されます

### 3. メッセージ履歴

- 投稿したメッセージはすべてローカルストレージに保存されます
- ブラウザをリロードしてもメッセージは保持されます
- 複数ユーザーのメッセージが混在表示されます

### 4. メッセージ上限

- メッセージは最大10個まで保管されます
- 11個のメッセージが投稿されると、最初のメッセージが自動削除されます

## テスト

### 単体テスト

- `tests/unit/storage.test.js`：ローカルストレージ操作のテスト
- `tests/unit/models.test.js`：ユーザー・メッセージモデルのテスト
- `tests/unit/ui.test.js`：DOM操作・画面表示のテスト

### 統合テスト

- `tests/integration/app.test.js`：ユーザーフロー全体のテスト

### テストカバレッジ

80% 以上のカバレッジを目指しています。

```bash
npm test -- --coverage
```

## トラブルシューティング

### npm install で エラーが出る

Node.js と npm が最新のバージョンにアップデートされていることを確認してください。

```bash
node --version   # v16 以上
npm --version    # v8 以上
```

### テストが実行されない

Jest が正しくインストールされているか確認してください。

```bash
npx jest --version
```

### メッセージが保存されない

ブラウザのローカルストレージが有効になっているか確認してください。プライベートブラウジングモードではローカルストレージが使用できない場合があります。

## プロジェクト構成

```
message-board/
├── src/                    # ソースコード
│   ├── index.html
│   ├── styles.css
│   ├── storage.js
│   ├── models.js
│   ├── ui.js
│   └── app.js
├── tests/                  # テストコード
│   ├── unit/
│   │   ├── storage.test.js
│   │   ├── models.test.js
│   │   └── ui.test.js
│   └── integration/
│       └── app.test.js
├── specs/                  # 仕様書
├── .specify/               # Specify ツール設定
├── .gitignore
├── package.json
├── jest.config.js
└── README.md
```

## ライセンス

MIT

## 開発チーム

Message Board App Implementation Team

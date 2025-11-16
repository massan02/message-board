# Implementation Plan: Message Board App

**Branch**: `001-message-board-app` | **Date**: 2025-11-16 | **Spec**: [spec.md](./spec.md)
**Input**: バニラ JavaScript（フレームワークなし）で最小限の実装。ローカルストレージを活用。

## Summary

メッセージボードアプリの実装計画。2画面構成（ログイン画面 + メッセージボード画面）で、バニラ JavaScriptとローカルストレージのみを使用。テスト駆動開発（TDD）に基づき、P1機能（ログイン、投稿、履歴表示）からP2機能（メッセージ上限管理）へ段階的に実装。

## Technical Context

**言語/バージョン**: JavaScript (ES2015+)、HTML5、CSS3
**主な依存関係**: なし（バニラ JS）。テストには Jest を採用
**ストレージ**: ローカルストレージ（ブラウザ内の永続化）
**テストフレームワーク**: Jest（ユニットテスト・統合テスト）
**ターゲットプラットフォーム**: モダンブラウザ（Chrome, Firefox, Safari, Edge）
**プロジェクト型**: Webアプリケーション（SPA）
**パフォーマンス目標**: 画面遷移100ms以内、メッセージ投稿即座に表示
**制約**: メッセージ最大10個、ページサイズなし、オフライン対応（ローカルストレージ）
**規模/スコープ**: 単一ユーザー + 複数ユーザー両対応（同一ブラウザ）、2画面、4つのユーザーストーリー

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Constitution 準拠の評価

| 原則 | チェック項目 | 評価 | 根拠 |
|-----|-----------|------|------|
| I. Simplicity First | フレームワーク最小化 | ✅ Pass | バニラ JS のみ、外部フレームワークなし |
| II. TDD (NON-NEGOTIABLE) | テスト設計とカバレッジ | ✅ Pass | Jest による単体・統合テスト必須。タスク分解で明記 |
| III. Clear Data Model | エンティティ・スキーマ定義 | ✅ Pass | ローカルストレージの JSON スキーマを明確化済み |
| IV. User-Centric Design | ユーザーストーリー・アクセプタンス基準 | ✅ Pass | spec.md で 4 つのユーザーストーリーと 6 つの成功基準を定義 |
| V. Documentation as Code | README・仕様・データモデル | ✅ Pass | quickstart.md、data-model.md、API contracts で完全カバー |

**結論**: すべての基本原則を満たしています。複雑さの増加なし。

### Project Structure

#### Documentation (this feature)

```text
specs/001-message-board-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API, storage contracts)
├── checklists/
│   └── requirements.md  # 品質チェックリスト
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

#### Source Code (repository root)

```text
src/
├── index.html           # アプリケーション HTML エントリーポイント
├── styles.css           # アプリケーション全体のスタイル
├── storage.js           # ローカルストレージ管理（モジュール）
├── ui.js                # UI 更新ロジック（モジュール）
├── app.js               # メイン アプリケーションロジック（エントリーポイント）
└── models.js            # ユーザー・メッセージモデル（ビジネスロジック）

tests/
├── unit/
│   ├── storage.test.js  # ストレージモジュールの単体テスト
│   ├── models.test.js   # モデルの単体テスト
│   └── ui.test.js       # UI ロジックの単体テスト
└── integration/
    └── app.test.js      # E2E的な統合テスト

package.json             # 依存関係（Jest のみ）
jest.config.js           # Jest 設定
README.md                # プロジェクト README
```

**構造の選択理由**:
- シンプルな SPA（Single Page Application）モデル
- バニラ JS のみで実装可能な最小構成
- ストレージ・モデル・UI が明確に分離
- TDD に適した単体テスト + 統合テストの層構造

## Phase 0: Research & Decision Making

### 技術的決定事項

| 項目 | 決定 | 根拠 |
|-----|------|------|
| フレームワーク | なし（バニラ JS） | ユーザー要件「複雑なフレームワークを使用せず」に準拠。2画面の SPA は vanilla JS で十分 |
| ストレージ | ローカルストレージ | ユーザー要件「ローカルストレージ等を利用」。ブラウザ閉鎖後もデータ永続化が必要 |
| テストフレームワーク | Jest | Node.js ベースの standard test framework。バニラ JS プロジェクトに適合 |
| UI 更新方式 | DOM 直操作 | フレームワークなし構成では素の DOM API で十分。仮想 DOM 不要 |
| ビルド | なし | package.json + Jest のみ。バンドラ（Webpack等）は不要 |
| 状態管理 | アプリケーション変数 + ローカルストレージ | 複雑さ回避。Redux 不要 |

### 実装アーキテクチャの特徴

1. **モジュール分離**: storage.js（永続化）、models.js（ビジネスロジック）、ui.js（表示）、app.js（統合）
2. **イベント駆動**: ユーザー操作 → DOM イベント → app.js → models → storage/ui 更新
3. **テスト容易性**: 各モジュールは独立した関数として単体テスト可能
4. **データフロー**: ローカルストレージ ←→ メモリ内状態 ←→ DOM

---

## Phase 1: Design & Contracts

### データモデル

ローカルストレージの JSON スキーマは spec.md の「ストレージスキーマ仕様」で定義済み：

```json
{
  "userId": "string (ログイン名)",
  "messages": [
    {
      "id": "string (投稿者ID)",
      "content": "string (メッセージ内容)",
      "timestamp": "number (UNIX ミリ秒)"
    }
  ]
}
```

詳細は `data-model.md` で定義します。

### API/Contract 仕様

#### ローカルストレージコントラクト（storage.js）

**インターフェース**:
```javascript
// ローカルストレージからデータを読み込む
loadState() → { userId, messages } or null

// ローカルストレージにデータを保存
saveState(state) → void

// 初期化（テスト用）
clearState() → void
```

#### モデルコントラクト（models.js）

**インターフェース**:
```javascript
// ユーザーのログイン
User.login(loginName) → User

// ユーザー情報取得
User.getCurrent() → User | null

// メッセージ投稿
Message.post(userId, content) → Message

// メッセージ一覧取得
Message.getAll() → Message[]

// メッセージ上限管理（最大10個、古い順に削除）
Message.enforceLimit() → void
```

#### UI コントラクト（ui.js）

**インターフェース**:
```javascript
// ログイン画面を表示
showLoginScreen() → void

// メッセージボード画面を表示
showMessageBoard(userId, messages) → void

// エラーメッセージを表示
showError(message) → void

// 入力欄をクリア
clearInput() → void
```

### フロー図（テキスト）

```
起動
 ↓
[ローカルストレージ読み込み]
 ↓
ユーザーID保存済み？
 ├─ YES → メッセージボード画面へ
 └─ NO → ログイン画面へ

[ログイン画面]
 ↓
ログイン名入力 → 送信
 ↓
空文字列チェック
 ├─ YES → エラー表示
 └─ NO → userId をメモリ + ストレージに保存
 ↓
[メッセージボード画面へ]

[メッセージボード画面]
 ↓
メッセージ入力 → 投稿
 ↓
空文字列チェック
 ├─ YES → エラー表示
 └─ NO → Message.post() 呼び出し
 ↓
[ローカルストレージ保存 + UI 更新]
 ↓
メッセージ数 > 10？
 ├─ YES → 古いメッセージ削除（FIFO）
 └─ NO → 次の投稿待機
```

---

## Phase 2 Scope (Preview)

次のステップ `/speckit.tasks` で以下を生成予定：

1. **P1 フェーズタスク**: ログイン・投稿・履歴表示
2. **P2 フェーズタスク**: メッセージ上限管理
3. **各タスクごとのテストスイート**: 期待される受け入れ条件
4. **実装順序**: 依存関係を考慮した段階的実装

---

**Next**: `/speckit.tasks` コマンドで詳細なタスク分解を行います。

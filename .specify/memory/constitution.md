<!--
  Constitution Sync Impact Report
  ================================
  Version change: TEMPLATE → 1.0.0 (Initial adoption)
  Action: First constitution creation for Message Board project

  Modified principles: N/A (new document)
  Added sections: Core Principles (5), Technology Standards, Development Workflow, Governance
  Removed sections: N/A

  Templates updated:
    ✅ Constitution created
    ⚠ spec-template.md - manual review recommended for alignment
    ⚠ plan-template.md - manual review recommended for technology context section
    ⚠ tasks-template.md - verify task categorization aligns with principles

  Deferred items: None
-->

# Message Board Constitution

## Core Principles

### I. Simplicity First

シンプルさを最優先とします。必要のない機能は追加しません。YAGNI (You Aren't Gonna Need It) 原則を厳格に守り、現在の要件を満たす最小限の実装を目指します。

- 複雑さの増加は明確な理由と承認が必須
- コードは読みやすさを優先
- 設計は過度に汎化しない

### II. Test-Driven Development (NON-NEGOTIABLE)

テスト駆動開発は非交渉です。すべての機能実装はテストファーストで進めます。

- テストコードを先に書く → 承認 → テスト失敗 → 実装 → テスト成功のサイクルを必須とします
- 単体テスト、統合テストを含む十分なカバレッジを必須とします
- テストなしのコード追加は認めません

### III. Clear Data Model

データモデルは明確かつドキュメント化されなければなりません。

- すべてのエンティティと関係を定義する
- 各フィールドの目的と制約を明記する
- スキーマ変更は計画的に実施し、マイグレーションを含める

### IV. User-Centric Design

機能はユーザーのニーズから出発します。

- ユーザーストーリーとアクセプタンス基準を明確に定義してから実装開始
- 実装前にユーザー視点で動作を検証
- UI/UX は機能と同等の重要性を持つ

### V. Documentation as Code

ドキュメントはコードの一部です。

- 機能の目的、使い方、制約は必ずドキュメント化
- README、API仕様、データモデル図は常に最新
- コード内注釈は「なぜ」を説明し、実装の詳細ではなく意図を記述

## Technology Standards

**言語/フレームワーク**: プロジェクト要件に基づき決定（学習目的か本番利用か）
**テストフレームワーク**: 言語標準またはコミュニティスタンダードを採用
**データストレージ**: 要件が明確になるまで簡易実装を優先（ファイル/メモリ/軽量DB）
**バージョン管理**: Git 必須、意味のあるコミットメッセージとブランチ戦略を使用

**非機能要件基準**:
- パフォーマンス: 教育的なスケール（100ユーザーレベル）で十分
- セキュリティ: 学習プロジェクトだが、基本的なベストプラクティスを遵守

## Development Workflow

1. **要件定義**: ユーザーストーリーと受け入れ基準を spec.md に記述
2. **テスト設計**: 実装前にテストケースを定義
3. **実装**: TDD に従い、テスト成功を目指して実装
4. **レビュー**: コード品質、テストカバレッジ、ドキュメント完全性をチェック
5. **マージ**: すべてのゲートをクリアして初めてマージ可能

**レビュー基準**:
- テストカバレッジ最小 80%（緊急時 70%）
- ドキュメント記述完了
- コード風格統一
- セキュリティ脆弱性の確認

## Governance

この Constitution はプロジェクト全体のガバナンスを定めます。

**改正手続き**:
- 原則変更は理由書付き提案として README または spec 内に記録
- 大きな改変（原則追加・削除）は版バージョンをメジャーアップ
- 明確化・追加（新原則）はマイナーアップ
- 表現修正のみはパッチアップ

**コンプライアンス確認**:
- すべてのレビューで Constitution 準拠を確認
- 違反がある場合は改修または例外を文書化

**実行ガイダンス**:
実装作業時の詳細な進め方は CLAUDE.md を参照してください。

---

**Version**: 1.0.0 | **Ratified**: 2025-11-16 | **Last Amended**: 2025-11-16

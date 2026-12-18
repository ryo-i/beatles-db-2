# beatles-db-2

ビートルズの楽曲データベースを、Next.js と NestJS で作り直したリポジトリです。公開 URL は [https://beatles-db.vercel.app/](https://beatles-db.vercel.app/) です。旧 [beatles-db](https://github.com/ryo-i/beatles-db) のリポジトリは活動記録として残しています。

## できること

- **Songs** … カテゴリ・年・形式・人物と役割・フリーワードなどで絞り込み。並び替えあり
- **Releases** … アルバム／シングル／EP の作品一覧
- **Charts** … 年×形式・カバー率・人物などの件数グラフ
- **About** … 使い方とデータの説明

旧サイトとの主な違いは、PostgreSQL に正規化したうえで人物と役割を横断して引けること、API を NestJS + OpenAPI に分けたこと、作品一覧とグラフを足したことです。構成を選んだ理由は [docs/decision.md](docs/decision.md) にあります。

## 技術スタック

- フロントエンド: Next.js 15（App Router）、React 19、TypeScript、Tailwind CSS、Recharts（グラフ）
- バックエンド: NestJS 11、TypeScript
- DB: PostgreSQL 16、Prisma（本番は Neon）
- API: OpenAPI からフロントの型を生成する。Swagger は `/api`。作品一覧は `GET /tracks/releases`、グラフ用の集計は `GET /tracks/stats`
- テスト: フロントは Vitest と Playwright、バックエンドは Jest。足す範囲は [docs/checks.md](docs/checks.md)
- CI: GitHub Actions（`main` への push と PR で lint、ビルド、単体・E2E）。内容は [docs/deploy.md](docs/deploy.md#ci-とデプロイ)
- デプロイ: Vercel（フロント＋ API）と Neon。手順は [docs/deploy-vercel.md](docs/deploy-vercel.md)
- 開発環境: Docker Compose

## ドキュメント

`docs/` に新しい Markdown を足したら、この一覧に1行足す。文書の中身を直しただけでは、一覧は変えない。

- 起動、Swagger、Prisma Studio、Storybook: [docs/local.md](docs/local.md)
- いまのコードの置き方: [docs/architecture.md](docs/architecture.md)
- スキーマ: [docs/schema.md](docs/schema.md)
- 実装の順番: [docs/plan.md](docs/plan.md)
- 曲詳細のレスポンス: [docs/track-detail.md](docs/track-detail.md)
- テスト、Swagger、Storybook をいつ更新するか: [docs/checks.md](docs/checks.md)
- 元データの列: [docs/source_table.md](docs/source_table.md)
- 一覧のあとに検討するアイデア: [docs/ideas.md](docs/ideas.md)
- この構成に決めた理由: [docs/decision.md](docs/decision.md)
- デプロイ: [docs/deploy.md](docs/deploy.md)
- Vercel と Neon: [docs/deploy-vercel.md](docs/deploy-vercel.md)

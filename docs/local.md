# ローカル開発

Docker と Docker Compose を使います。依存はリポジトリルートの `package-lock.json` を `npm ci` で入れます。

```bash
cp .env.example .env
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
npm ci
docker compose up --build
```

DB の公開ポートは `55432` です。このマシンに入っている PostgreSQL の `5432` と重ならないようにしています。コンテナの中から DB を見るときは `db:5432` です。

| サービス | URL |
| --- | --- |
| 画面 | http://localhost:3000 |
| API | http://localhost:3001/ |
| 曲一覧 API | http://localhost:3001/tracks |
| 曲数 API | http://localhost:3001/tracks/count |
| 収録作品 API | http://localhost:3001/tracks/release?catalogCode=BE-S-01 |
| 作品一覧 API | http://localhost:3001/tracks/releases |
| 集計 API | http://localhost:3001/tracks/stats |
| 曲詳細 API | http://localhost:3001/tracks/1 |
| 曲一覧の画面 | http://localhost:3000/ |
| カテゴリの画面 | http://localhost:3000/category/paul |
| 作品一覧の画面 | http://localhost:3000/releases |
| グラフの画面 | http://localhost:3000/charts |
| 曲詳細の画面 | http://localhost:3000/track/1 |
| Swagger | http://localhost:3001/api |
| DB | localhost:55432 |

曲データは `data/seed/` から入れ直します。`prisma db seed` は行を足しません。`persons` はクレジットの人物で、見本の登録 API はありません。

```bash
cd apps/backend
DATABASE_URL=postgres://user:password@127.0.0.1:55432/mydb npm run import:data
```

## Swagger が開かないとき

通常は `http://localhost:3001/api` を開きます。404 になる場合は、DB を Docker で起動したまま backend だけホストで起動します。

```bash
docker compose up -d db
docker compose stop backend
DATABASE_URL=postgres://user:password@127.0.0.1:55432/mydb npm exec --workspace=apps/backend prisma migrate deploy
DATABASE_URL=postgres://user:password@127.0.0.1:55432/mydb BACKEND_PORT=3001 npm run start:dev --workspace=apps/backend
```

この状態で `http://localhost:3001/api` と `http://localhost:3001/api-json` を開けます。Docker の backend に戻すときは `docker compose up --build` です。

## Prisma Studio

```bash
npm run studio
```

- URL: `http://localhost:5555`
- サンプル投入前は `There are no rows in this table` と出ます

`npm run studio` は、ホストから `127.0.0.1:55432` へ接続します。DB プロセスは Docker 内の `db:5432` のままです。

次のエラーは、接続先が別の PostgreSQL になっているときに起きます。

- `Can't reach database server at db:5432`
- `User was denied access on the database`
- `Invalid STUDIO_EMBED_BUILD ...`（詳細表示時に長いスタックが出る）

## E2E の HTML レポート

通常の `npm run test:e2e --workspace=apps/frontend` は、成否だけを出します。画面の HTML レポートが欲しいときだけ、次を実行します。

フロントの E2E は専用の画面とモック API を立てます。既定は `127.0.0.1:3100` と `:3101` です。変わるときは `E2E_HOST`、`E2E_FRONTEND_PORT`、`E2E_API_PORT` を付けます。E2E 用の `NEXT_PUBLIC_API_URL` もその場の環境変数だけです（ソースには書きません）。ビルド出力は `.next-e2e` に分け、手元の `npm run dev`（`.next`）へ同じ埋め込みが混ざらないようにしています。

```bash
npm run test:e2e:report --workspace=apps/frontend
npm exec --workspace=apps/frontend -- playwright show-report
```

レポートとスクリーンショットは `apps/frontend/playwright-report/` と `apps/frontend/test-results/` にでき、git には入りません。

自動のスクリーンショットは、テスト終了時に見えている範囲だけです。ページ全体は `screenshot` の `fullPage`、クリックなどの前後は trace で残せます。いまのレポートコマンドは終了時の表示範囲だけを撮ります。trace は失敗して再実行したとき用で、`retries` が 0 なので通常は残りません。

## Storybook

```bash
npm run storybook
```

- URL: `http://localhost:6006`
- 実行場所はリポジトリのルートです
- 登録している Story は `AboutArticle`、`TrackView`、`TrackStatus`、`TrackListView`、`ReleasesView`、`ChartsView`、`FilterChipList`、`CategoryNav`、`PageBreadcrumb`、`PageStatus` です
- Storybook は Vite なので、`@/` と `next/link` / `next/navigation` は `.storybook/main.ts` で解決する

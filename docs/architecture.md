# アーキテクチャ

いま動いている画面は、曲一覧 `/` と `/category/:path`、曲詳細 `/track/:id`、作品一覧 `/releases`、About `/about`、グラフ `/charts` です。曲一覧は `GET /tracks`、曲数は `GET /tracks/count`、収録作品の表示名は `GET /tracks/release`、作品一覧は `GET /tracks/releases`、集計は `GET /tracks/stats`、曲詳細は `GET /tracks/:id` です。曲のテーブルは Prisma にあり、370曲は `data/seed/` から入ります。今後の曲データは `data/seed/` を直します。`data/data.json` は初期のスプシの書き出しです。実装の順番は [plan.md](plan.md) です。

## バックエンド

機能モジュールの中を、プレゼンテーション層、ドメイン層、データアクセス層に分けます。Prisma はデータアクセス層だけが使います。機能をまたいで使う例外処理、検証、データベース接続は `common` や専用のモジュールに置き、他の機能の Service や Repository の中は import しません。HTTP の形は Controller、ユースケースは Service、問い合わせの形は Repository に置きます。Prisma の型は Repository の外に出しません。他の機能が必要なら、そのモジュールが公開した Service だけを使います。

```
TracksController → TracksService → TracksRepository → Prisma
```

- `tracks/tracks.controller.ts` : エンドポイント
- `tracks/dto/` : リクエストとレスポンスの DTO。Swagger と class-validator を付ける
- `tracks/tracks.service.ts` : ユースケース
- `tracks/track.ts` : ドメイン型
- `tracks/tracks.repository.ts` : Prisma
- `app.controller.ts` : ルートメッセージ
- `common/filters/global-exception.filter.ts` : 共通の例外処理

`data/seed/` の読み取りと紐づきの確認は、`src` の外の `apps/backend/prisma/discography/` です。起動中の API は使いません。今後の seed の読み取りも、`src` に置かず `apps/backend/prisma/` に置きます。

## フロントエンド

Next.js の App Router はルーティングと metadata（OGP）に使います。曲一覧、曲詳細、作品一覧、グラフの中身は、ブラウザから API を呼びます。About は `content/about.md` を表示し、API は呼びません。

画面の機能は `features/tracks/`、`features/about/`、`features/charts/`、`features/releases/` にまとめます。feature をまたぐ UI は `components` に置き、そこから feature を import しません。`features` 同士は import しません。カテゴリ定数は `lib/categories.ts` に置き、曲一覧・作品一覧・グラフから使います。ページは各 feature の `index` と、URL のクエリを読む href を使います。サーバーで metadata を取るときだけ、`"use client"` の外にある API を直接 import します。

### 共通 UI（`components/`）

複数の画面で同じ枠・見出し・リンク色・本文画像を使うときは、feature に同じ Tailwind を直書きせず `components/` に切り出します。

- **コンポーネント**にするもの: タグと意味が決まっているもの（`PageMain`、`PageHeading`、`ContentFigure` など）。ファイルは役割ごとでよい（見出し一式は `page.tsx`、画像は `ContentFigure.tsx`）。
- **class 文字列**にするもの: 見た目だけ共有し、呼び出し側が `<a>` や `Link` などタグを選ぶもの（`pageLinkClass`、`pageMainClass`、`filterChipClass` / `filterChipCurrentClass`）。
- **二次フィルタのチップ**: `FilterChipList`（形式・人物項目など）。カテゴリタブ（`CategoryNav`）は下線タブのまま。
- About の Markdown 専用見出し（背景付き h2 など）や、曲詳細の `dl` のようなページ固有の本文は、無理に共通化しない。

title と description はページの metadata に置きます。`og:title` と `og:description` も同じ文にします。画面の見出しと title は同じでなくてよいです。条件が URL にある一覧は、`generateMetadata` がパスとクエリから title と description を作ります。件数は使いません。ページ番号と、何件中の何件かは画面に残し、title と description には入れません。URL に名前が無い1件のページは、`generateMetadata` が API から名前を取ります。文章が決まっているページは metadata に直接書きます。

曲一覧は、絞り込みが無いとき title をサイト名だけにします。カテゴリと検索条件が両方あるときは、カテゴリ名を先にし、条件は括弧に入れます。`page` と `sort` は入れません。並びの既定は発売日の古い順（API は id 昇順）。新しい順は `?sort=newest`、曲名順は `?sort=title` です。切替は件数横のプルダウンです。

`#A63744` は曲名、サイト内の案内、選択中のカテゴリに使う。一覧の年と format は灰色のタグ、収録作品名とアーティストは濃い色の下線にする。見出しと本文は濃い色にする。

```
Page → Feature（Component / Hook / API） → 共通 axios クライアント
```

- `app/layout.tsx` : ルート layout。`lang="ja"`、サイト名の metadata、`next/font`（Geist）。見た目の枠は `SiteFrame`
- `app/globals.css` : Tailwind（Preflight 含む）とサイト固有の `@layer base` だけ。別途 normalize / reset は入れない
- `app/page.tsx` : 全体の曲一覧 `/`。`SiteFrame` の中で、年、format、カタログ番号、アーティスト、オリジナル、フリーワード、人物と役割、並び（`sort=newest` / `sort=title`）、ページを URL のクエリにして、ブラウザから `GET /tracks` を呼ぶ。`?category=` は `/category/:path` へ移す
- `app/category/[category]/page.tsx` : カテゴリの曲一覧 `/category/:path`。絞り込みのクエリは `/` と同じ。カテゴリはパスなので、API へは `category` として付ける
- `components/SiteFrame.tsx` : 曲一覧、曲詳細、作品一覧、About、グラフで使うヘッダー、検索、フッター。ナビは Songs / Releases / Charts / About
- `components/CategoryNav.tsx` : カテゴリタブ。曲一覧・作品一覧・グラフで共有する。Storybook でも使う
- `components/FilterChipList.tsx` : 二次フィルタのチップ列（形式・人物項目）。クラス定数は曲一覧の年・形式タグでも使う。Storybook でも使う
- `components/PageBreadcrumb.tsx` : パンくず。曲一覧・作品一覧・グラフ・曲詳細で共有する。Storybook でも使う
- `components/ContentFigure.tsx` : 本文用の画像。`figure` と `border-stone-300` の細い線。About の Markdown 画像から使う
- `components/page.tsx` : ページ幅（`PageMain`）、見出し（`PageHeading` など）、リード、リンク色、読み込み／エラー（`PageStatus`）。一覧・詳細・About・グラフで共有する。`PageStatus` は Storybook でも使う
- `lib/categories.ts` : カテゴリの path と表示名（先頭 All）
- `app/releases/layout.tsx` : 作品一覧。中身は `SiteFrame`
- `app/releases/page.tsx` : 作品一覧。`?category=` と `?format=`（Album / Single / EP。省略時は Album）で絞る。中身は `@/features/releases` の `Releases`
- `features/releases/` : 作品一覧 feature。形式は曲一覧の年・形式と同じチップ切替（`FilterChipList`、`scroll={false}`）。アルバム内はカタログ区分で「アルバム（スタジオ／編集盤／ライブ）」に分け、各区分は発売日順。作品名横の番号はカタログ末尾（`BE-S-12` → 12）。発売日・レーベルの文言は曲詳細と同じ。見た目は曲一覧寄り（小さい字・作品間の線）。表示は `ReleasesView` で、Storybook でも使う
- `app/about/layout.tsx` : About。中身は `SiteFrame`
- `app/about/page.tsx` : 固定ページ。`content/about.md` を読み、API は呼ばない。title と description は metadata に書く
- `content/about.md` : About の文章
- `features/about/index.ts` : About の公開口。`"use client"` の境界にする
- `features/about/components/AboutArticle.tsx` : Markdown の表示。`react-markdown` を使う
- `app/charts/layout.tsx` : グラフ。中身は `SiteFrame`
- `app/charts/page.tsx` : グラフ。`?category=` と人物の `?role=` で絞る。中身は `@/features/charts` の `Charts`
- `features/charts/index.ts` : グラフ feature の公開口。`"use client"` の境界にする
- `features/charts/components/Charts.tsx` : 集計の取得を持つラッパー
- `features/charts/components/ChartsView.tsx` : Recharts の棒グラフ。All のときカテゴリ → 年と形式 → カバー率 → 人物。カテゴリ図は All のときだけ。人物の項目は曲一覧と同じチップ切替（`FilterChipList`、`scroll={false}`）・上位以外はその他。カバー率は自作／カバーの割合。Storybook でも使う
- `features/charts/hooks/useTrackStats.ts` : 集計の取得
- `features/charts/api/charts-api.ts` : `GET /tracks/stats`（`years`、`categories`、`covers`、`peopleByRole`）
- `features/charts/types/stats.ts` : 生成型から `TrackStats` を再エクスポート
- `features/releases/types/release.ts` : 生成型から `ReleaseList` と `ReleaseListItem` を再エクスポート
- `app/track/layout.tsx` : 曲ページ。中身は `SiteFrame`
- `app/track/[id]/page.tsx` : 曲詳細。`generateMetadata` が `GET /tracks/:id` から title と description を取る。中身は `@/features/tracks` の `Track`
- `features/tracks/index.ts` : 曲 feature の公開口。`"use client"` の境界にする
- `features/tracks/components/Track.tsx` : 曲詳細の取得を持つラッパー
- `features/tracks/components/TrackList.tsx` : 曲一覧の取得を持つラッパー
- `features/tracks/components/TrackStatus.tsx` : loading、error、曲がないとき（見た目は `PageStatus`）
- `features/tracks/components/TrackView.tsx` : 曲詳細の表示。Storybook で使う
- `features/tracks/components/TrackListView.tsx` : 曲一覧の表示。Storybook で使う
- `features/tracks/hooks/useTrack.ts` : 曲詳細の取得
- `features/tracks/hooks/useTrackList.ts` : 曲一覧の取得
- `features/tracks/api/track-api.ts` : `GET /tracks`、`GET /tracks/count`、`GET /tracks/release`、`GET /tracks/:id`。フリーワードは曲名、アーティスト、収録作品名、オリジナル、人物、役割、レーベル、国、備考を見る。`GET /tracks/release` はカタログ番号から作品名と形式だけを取る。一覧のパンくずはクライアント（`useTrackRelease`）、title / OGP はサーバーの `generateMetadata` から呼ぶ
- `features/tracks/types/track.ts` : 生成型から `TrackDetail` と `TrackList`、`TrackReleaseSummary` を再エクスポート
- `lib/api-client.ts` : 共通 axios クライアント（`timeout: 10s`。超過は各 hook のエラー表示へ）
- `lib/openapi.d.ts` : OpenAPI から生成した型。直接編集しない

## API 型

```
backend DTO / Swagger
  → apps/backend/openapi.json
  → apps/frontend/src/lib/openapi.d.ts
  → axios
```

フロントの API 型は OpenAPI から生成します。feature の `types/` はその生成型を再エクスポートし、同じフィールドを手では書きません。backend の API を変えたら `npm run generate:api` で更新します。バックエンドのドメイン型は `tracks/track.ts` に置きます。

Swagger は `@nestjs/swagger` でコードから生成します。一覧のクエリは `TrackListQueryDto` を使い、`ValidationPipe` が不要な項目の除去と型変換をします。

## データベース

テーブルの形は [schema.md](schema.md) の ER 図に書きます。`schema.prisma` のテーブル、列、関係を変えたら、同じ変更でその図を直します。図は手で書きます。

backend コンテナは、プロセスの起動前に `prisma migrate deploy` を実行します。フォルダが複数あってもコマンドは1回で、未適用分を時系列どおりまとめて適用します。適用済みは再実行しません。新しい migration を作るときは `prisma migrate dev` を使います。

`prisma/seed.ts` は何も入れません。370曲は `npm run import:data` で `data/seed/` から入れます。入れる前に、テーブル同士の紐づきを確認します。`data/data.json` との完全一致は `npm run test:reconcile --workspace=apps/backend` で、毎回のテストでは見ません。起動時には実行しません。

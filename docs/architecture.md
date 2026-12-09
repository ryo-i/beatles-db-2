# アーキテクチャ

いま動いている画面は、人物の見本、曲一覧 `/songs`、曲詳細 `/track/:id`、About `/about` です。曲一覧は `GET /tracks`、曲数は `GET /tracks/count`、曲詳細は `GET /tracks/:id` です。曲のテーブルは Prisma にあり、370曲は `data/seed/` から入ります。今後の曲データは `data/seed/` を直します。`data/data.json` は初期のスプシの書き出しです。実装の順番は [plan.md](plan.md) です。

## バックエンド

機能モジュールの中を、プレゼンテーション層、ドメイン層、データアクセス層に分けます。Prisma はデータアクセス層だけが使います。機能をまたいで使う例外処理、検証、データベース接続は `common` や専用のモジュールに置き、他の機能の Service や Repository の中は import しません。HTTP の形は Controller、ユースケースは Service、問い合わせの形は Repository に置きます。Prisma の型は Repository の外に出しません。他の機能が必要なら、そのモジュールが公開した Service だけを使います。

```
PersonsController → PersonsService → PersonsRepository → Prisma
```

- `persons/persons.controller.ts` : エンドポイント
- `persons/dto/` : リクエストとレスポンスの DTO。Swagger と class-validator を付ける
- `persons/persons.service.ts` : ユースケース
- `persons/person.ts` : ドメイン型
- `persons/persons.repository.ts` : Prisma
- `app.controller.ts` : ルートメッセージ
- `common/filters/global-exception.filter.ts` : 共通の例外処理

## フロントエンド

Next.js の App Router はルーティングと metadata（OGP）に使います。人物一覧、曲一覧、曲詳細の中身は、ブラウザから API を呼びます。About は `content/about.md` を表示し、API は呼びません。画面の機能は `features/persons/`、`features/tracks/`、`features/about/` にまとめます。feature をまたぐ UI は `components` に置き、そこから feature を import しません。`features` 同士は import しません。ページは各 feature の `index` だけを使います。サーバーで metadata を取るときだけ、`"use client"` の外にある API を直接 import します。

`#A63744` は曲名、サイト内の案内、選択中のカテゴリに使う。一覧の年と format は灰色のタグ、収録作品名とアーティストは濃い色の下線にする。見出しと本文は濃い色にする。

```
Page → Feature（Component / Hook / API） → 共通 axios クライアント
```

- `app/page.tsx` : ページ（Server Component）。`@/features/persons` から `Persons` を呼ぶ
- `components/SiteFrame.tsx` : 曲一覧、曲詳細、About で使うヘッダー、検索、フッター
- `app/songs/page.tsx` : 曲一覧。カテゴリ、年、format、フリーワード、人物と役割は URL のクエリにして、ブラウザから `GET /tracks` を呼ぶ
- `app/about/layout.tsx` : About。中身は `SiteFrame`
- `app/about/page.tsx` : 固定ページ。`content/about.md` を読み、API は呼ばない。title と description は metadata に書く
- `content/about.md` : About の文章
- `features/about/index.ts` : About の公開口。`"use client"` の境界にする
- `features/about/components/AboutArticle.tsx` : Markdown の表示。`react-markdown` を使う
- `app/track/layout.tsx` : 曲ページ。中身は `SiteFrame`
- `app/track/[id]/page.tsx` : 曲詳細。`generateMetadata` が `GET /tracks/:id` から title と description を取る。中身は `@/features/tracks` の `Track`
- `features/tracks/index.ts` : 曲 feature の公開口。`"use client"` の境界にする
- `features/tracks/components/Track.tsx` : 曲詳細の取得を持つラッパー
- `features/tracks/components/TrackList.tsx` : 曲一覧の取得を持つラッパー
- `features/tracks/components/TrackStatus.tsx` : loading、error、曲がないとき
- `features/tracks/components/TrackView.tsx` : 曲詳細の表示。Storybook で使う
- `features/tracks/components/TrackListView.tsx` : 曲一覧の表示。Storybook で使う
- `features/tracks/hooks/useTrack.ts` : 曲詳細の取得
- `features/tracks/hooks/useTrackList.ts` : 曲一覧の取得
- `features/tracks/api/track-api.ts` : `GET /tracks`、`GET /tracks/count`、`GET /tracks/:id`。フリーワードは曲名、アーティスト、収録作品名、オリジナル、人物、役割、レーベル、国、備考を見る
- `features/tracks/types/track.ts` : 生成型から `TrackDetail` と `TrackList` を再エクスポート
- `features/persons/index.ts` : feature の公開口。`"use client"` の境界にし、ページ本体は Server Component のままにする
- `features/persons/components/Persons.tsx` : データ取得を持つラッパー
- `features/persons/components/PersonsStatus.tsx` : loading と error の表示
- `features/persons/components/PersonsView.tsx` : 表示専用。Storybook で使う
- `features/persons/hooks/usePersons.ts` : データ取得
- `features/persons/api/person-api.ts` : API 呼び出し
- `features/persons/types/person.ts` : 生成型から `Person` と `CreatePersonDto` を再エクスポート
- `lib/api-client.ts` : 共通 axios クライアント
- `lib/openapi.d.ts` : OpenAPI から生成した型。直接編集しない

## API 型

```
backend DTO / Swagger
  → apps/backend/openapi.json
  → apps/frontend/src/lib/openapi.d.ts
  → axios
```

フロントの API 型は OpenAPI から生成します。backend の API を変えたら `npm run generate:api` で更新します。バックエンドのドメイン型は `persons/person.ts` に置きます。

Swagger は `@nestjs/swagger` でコードから生成します。`POST /persons` は `CreatePersonDto` を使い、`ValidationPipe` が不要な項目の除去と型変換をします。

## データベース

backend コンテナは、プロセスの起動前に `prisma migrate deploy` を実行します。適用済みの migration は再実行しません。新しい migration を作るときは `prisma migrate dev` を使います。

`prisma/seed.ts` は何も入れません。370曲は `npm run import:data` で `data/seed/` から入れます。入れる前に、テーブル同士の紐づきを確認します。`data/data.json` との完全一致は `npm run test:reconcile --workspace=apps/backend` で、毎回のテストでは見ません。起動時には実行しません。

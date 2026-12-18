# 進め方

2026-11-25 時点の順番です。テーブルの形は [schema.md](schema.md)、列の分け方は [source_table.md](source_table.md)、曲詳細のレスポンスは [track-detail.md](track-detail.md)、公開中のサイトを残す判断は [decision.md](decision.md)、一覧のあとに検討するアイデアは [ideas.md](ideas.md) にあります。

いま動いている画面は、曲一覧 `/` と `/category/:path`、曲詳細 `/track/:id`、作品一覧 `/releases`、About `/about`、グラフ `/charts` です。370曲は PostgreSQL に入っています。

## 先に docs へ書くもの

テーブルは、列の分け方に判断が多かったので [schema.md](schema.md) を先に書いた。フロントとバックの枠は、すでに [architecture.md](architecture.md) と `features/tracks/` にある。Controller、Service、Repository と、feature のフォルダをもう一度設計しない。

曲詳細のレスポンスは [track-detail.md](track-detail.md) に書いた。画面の項目は公開中の曲詳細に合わせ、このレスポンスから取る。コンポーネントの分割は、`features/tracks/` に合わせる。動いたパスは architecture.md に追記する。

## 順番

依存は、テーブル、取り込み、API、画面の順です。API と画面は、曲詳細で先に一周し、そのあと一覧と絞り込みに広げます。終わった項目は、このリストの位置のまま `[x]` にします。

- [x] **Next.js と NestJS の土台にする。**
- [x] **テーブルの形を [schema.md](schema.md) に書く。**
- [x] **曲データの記入漏れを直す。** `RS-S-01` と、「Yes It Is」のアートワーク。
- [x] **Prisma のテーブルを schema.md にする。** migration を作る。いまの `Person` は `id` と `name` だけの見本なので、曲の `persons` に差し替える。織田信長、豊臣秀吉、徳川家康の seed は使わない。
- [x] **370曲をそのテーブルへ入れる。** 取り込みは `data/seed/` を読む。リリースの日付やレーベルは1回だけ書き、曲はカタログ番号で指す。人物、役割、オリジナルの分け方は schema.md に従う。`data/data.json` は、その seed と一致しているかの突合に使う。入った件数と、同じカタログ番号の中で日付やアートワークが割れていないことで確認する。
- [x] **曲詳細のレスポンスの形を [track-detail.md](track-detail.md) に書く。** URL、返すフィールド、人物と役割をどこまで含めるか。画面の項目は公開中の曲詳細に合わせ、このレスポンスから取る。
- [x] **曲詳細の読み取り API を NestJS にする。** `TracksController`、`TracksService`、`TracksRepository` の順で、Prisma は Repository だけが使う。公開中の API は JSON をその場で走査しているので、処理の写しではなく、テーブルへの問い合わせにする。曲の登録 API は公開中の画面にないので、この項目では作らない。変えたら `npm run generate:api` で OpenAPI の型をフロントへ出す。
- [x] **曲詳細の画面を `features/tracks/` に作る。** 置き方は Bulletproof React の feature-based です。ページは App Router、見た目は Tailwind CSS です。Tailwind は土台に入っているので、CSS だけの差し替え作業にはしない。曲ページの title と description は `generateMetadata` でサーバーから取る。動いたパスは architecture.md に追記する。
- [x] **一覧と絞り込みを同じ形で足す。** カテゴリ、年、format、フリーワード、人物と役割。公開中の一覧は、カテゴリのあと1条件だけです。人物と役割を横断して引くのは、ここでの新しい動作です。一覧はブラウザから API を呼ぶ。
- [x] **固定ページを Markdown にする。** About のような文章と案内リンクは、リポジトリの Markdown に書く。API は呼ばない。曲の一覧と詳細は、これまでどおり API から取る。
- [x] **人物一覧の見本を外す。** フロントの `features/persons/` と `/` の見本画面、`GET /persons`、`POST /persons` を外す。`persons` テーブルとクレジットの人物は残す。曲一覧は `/` と `/category/:path` にする。
- [x] **集計 API を足す。** 年×形式、カテゴリ、カバー率（自作／カバー）、人物×詳細項目（作者・演奏など）の件数を返す。カテゴリで絞れる。テーブルは増やさない。形は [ideas.md](ideas.md) の視覚化に合わせ、変えたら `npm run generate:api` する。
- [x] **グラフページを足す。** 見出し・title は「グラフ」。`/charts` で Recharts の棒グラフを出す。並びは All のときカテゴリ → 年と形式 → カバー率 → 人物。カテゴリ図は All のときだけ。カテゴリタブは曲一覧と同じ（All が初期）。人物の項目はチップで切り替え、上位以外はその他。色はサイトの赤と stone 系。動いたパスは architecture.md に追記する。
- [x] **About 冒頭にイラストを載せる。** `content/about.md` と `public/` の画像。一覧トップへの常設紹介や別 Home は作らない。
- [x] **共通 UI をコンポーネントに切り出す。** `PageMain` / `PageHeading` / `PageSubheading` / `PageLead` / `pageLinkClass`（`components/page.tsx`）。本文画像は `ContentFigure`（`figure` + `border-stone-300`）。About の Markdown 専用見出し（背景付き h2 など）と、詳細の dl 本文はページ固有のまま。
- [x] **人物名の seed を直す。** （1）[x] `Marshall Fallwell, Jr.` → `Marshall Fallwell Jr.`（seed 内の Jr. はこの1人だけ）。（2）[x] `uncredited` 系を `Uncredited` 先頭に統一（単独・`(played by the Beatles)`・`players`）。クレジット件数は修正前後とも85件。文中の `…uncredited session players` はそのまま。あわせてハイフン統一（`Lennon–McCartney`→`Lennon-McCartney`）、`The Mike Sammes Singers`、`Reginald Kilbey`、カンマ前スペース除去、`[George Harrison]`→`George Harrison`+secondary。Dave/David・Unknown 系はそのまま。（3）[x] カンマ連名37件を個人行に分割（詳細リンク・絞り込み・グラフが一人ずつ）。`Gary Walker and others` は末尾1名のまま。メモは [source_table.md](source_table.md) の「人物名の手直し」。旧サイトは表示でカンマ分割＋セル部分一致だったが、新サイトは persons を分ける。seed 反映後はローカルと Neon へ `import:data`。
- [x] **ナビの Home を Songs にする。** 画面の英語メニューだけ。コードや API の `track` はそのまま。About の「Home」表記も揃える。
- [x] **作品一覧（Releases）を足す。** ナビ名 Releases、見出しは「作品一覧」。`/releases` と `?category=`。形式はアルバム／シングル／EP をチップ切替（`?format=`、初期はアルバム。見た目は曲一覧の年・形式と同じ）。各形式はリリース日順。発売日・レーベル（国）は曲詳細と同じ文言。見た目は曲一覧寄り。各作品から `catalogCode` で曲一覧へ絞る。全体の時系列混在は曲一覧側の役割のまま。動いたパスは architecture.md に追記する。
- [x] **公開中のサイトを切り替える。** 公開 URL はこのアプリ（beatles-db-2）に切り替え済み。旧 [beatles-db](https://github.com/ryo-i/beatles-db) リポジトリは残す。
- [x] **曲一覧に並び替えを足す。** 件数横のプルダウン。既定は発売日の古い順（クエリ無し）。`?sort=newest` は新しい順、`?sort=title` は曲名 A→Z。カタログ番号順は作らない。絞り込みと併用可。パンくず・title には入れない（`page` と同じ）。`GET /tracks` の orderBy、OpenAPI、About / architecture / ideas を揃える。

各項目で足すテスト、Swagger、Storybook の範囲は [checks.md](checks.md) にあります。API を足す項目では、単体とそのルートの Jest E2E を同じ作業に含めます。クエリを足すときは不正値の 400 も見ます。画面を足す項目では、E2E、表示部品・取得フック・ラッパーの Vitest、表示部品の Storybook を同じ作業に含めます。不具合を直すときは、再発したら落ちるテストを同じ作業に含めます。画面や API を足したら、同じ作業で architecture.md、local.md、deploy.md の一覧も直します。項目は上の塊ごとにコミットする（About イラスト、共通 UI、seed 修正、Songs、Releases など）。seed を直したらローカルと Neon の両方へ `import:data` する。

## 上のリストは、この3つにまとまります

- 370曲を PostgreSQL のテーブルにするのは、Prisma のテーブルと `data/seed/` の取り込みです。`data/data.json` は初期の突合に使いました。以降の修正は seed です。テーブルを作ってから入れます。
- 公開中の Next.js の API を NestJS のレイヤードアーキテクチャにするのは、曲詳細と一覧の API です。
- 公開中の画面を Bulletproof の feature にまとめ、styled-components を Tailwind にするのは、曲詳細と一覧の画面です。

このほかに、項目のあいだでやることは次です。

- OpenAPI からフロントの型を生成する。API と画面の間に入ります。
- 取り込み結果を件数で確認する。取り込みの完了条件です。
- 公開サイトの切り替えと人物名の seed 修正は済み。seed を直したあとはローカルと Neon へ `import:data`。
- 視覚化以外の一覧のあとで検討するアイデアは [ideas.md](ideas.md) にあります。グラフと作品一覧は上のリストで進めます。

# テストとカタログ

変更のたびに、テスト、Swagger、Storybook を全部は更新しない。種類ごとに足す。

## バックエンドの Jest

seed の紐づきのように、HTTP の入口が無い変更は単体だけにする。`src/**/*.spec.ts` と `prisma/discography` の単体は `npm test` で走る。`data.json` を分けた結果との一致は `npm run test:reconcile --workspace=apps/backend` だけで、毎回の単体テストでは走らない。

HTTP の API を足すときと、URL、返す JSON、ステータスを変えるときは、単体と E2E の両方を書く。単体は Controller や Service の規則を見る。E2E は `apps/backend/test/` で、アプリを起動してそのルートのステータスと JSON を見る。Prisma はモックし、実データベースには繋がない。人物 API がこの形である。絞り込みの単体は、クレジットの表ごとに例を1つ入れる。`track_persons` だけの期待値では、`release_persons` のアートワークが 0 件でも通る。

## フロント

部品とフックは Vitest の単体にする。Playwright の E2E は、曲詳細を開くのように、ユーザーが通る流れを足したときに書く。表示専用の部品を1つ足すだけでは書かない。グラフ（`/charts`）や作品一覧（`/releases`）のように画面を足したら、対応する `e2e/*.spec.ts` を足す。集計 API の形が変わったらモック JSON も揃える。Playwright はコミットでは走らせず、push と pull request の CI で走る。画面の E2E は API を差し替え、起動中の本物の応答は使わない。手元でバックエンドが動いていてもいなくても同じ結果にする。E2E 用の Next は `NEXT_DIST_DIR=.next-e2e` で、手元の `.next` と分けている。

## Swagger

URL、リクエスト、レスポンス、ステータスコードが変わったときに更新する。手では書かず、Controller と DTO から生成する。変えたあとは `npm run generate:api` で、OpenAPI とフロントの型を出す。seed や Repository の中だけの修正では走らせない。

## Storybook

表示専用コンポーネントの見た目や、loading、error、データあり、空、のような状態が変わったときにストーリーを足す。API、seed、データ取得のフックだけでは足さない。

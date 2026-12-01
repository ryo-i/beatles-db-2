# テストとカタログ

変更のたびに、テスト、Swagger、Storybook を全部は更新しない。種類ごとに足す。

## バックエンドの Jest

seed の分割や、`data.json` と `data/seed/` の突合のように、HTTP の入口が無い変更は単体だけにする。`src/**/*.spec.ts` の `npm test` で走る。

HTTP の API を足すときと、URL、返す JSON、ステータスを変えるときは、単体と E2E の両方を書く。単体は Controller や Service の規則を見る。E2E は `apps/backend/test/` で、アプリを起動してそのルートのステータスと JSON を見る。Prisma はモックし、実データベースには繋がない。人物 API がこの形である。

## フロント

部品とフックは Vitest の単体にする。Playwright の E2E は、曲詳細を開くのように、ユーザーが通る流れを足したときに書く。表示専用の部品を1つ足すだけでは書かない。

## Swagger

URL、リクエスト、レスポンス、ステータスコードが変わったときに更新する。手では書かず、Controller と DTO から生成する。変えたあとは `npm run generate:api` で、OpenAPI とフロントの型を出す。seed や Repository の中だけの修正では走らせない。

## Storybook

表示専用コンポーネントの見た目や、loading、error、データあり、空、のような状態が変わったときにストーリーを足す。API、seed、データ取得のフックだけでは足さない。

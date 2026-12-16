# 曲詳細のレスポンス

公開中の曲詳細に出ている項目を、この JSON から取る。公開中の API はスプレッドシートの1行を列名つきで返しているが、ここではテーブルに入っている形で返す。文字列の `/` や `:` は、レスポンスでは分け済みである。

曲の登録 API は作らない。

## URL

`GET /tracks/:id`

`:id` は `tracks.id` で、`data.json` の `id` と同じである。公開中のページ `/track/:id` もこの番号を使う。

曲がないときは 404 にする。前後の曲は、同じ並びの隣の id を画面が使う。このレスポンスには入れない。曲数は `GET /tracks/count` で、最後の曲では次の曲を押せなくする。

## フィールド

人物は `id` と `name` だけを返す。`profile` は返さない。役割は名前の文字列で、役割の id は返さない。

`billing` は `primary` と `secondary` である。公開中の画面は、`secondary` の名前を括弧で示す。

演奏に入る役割は、`vocal`、`songwriter`、`producer`、`engineer`、`film director`、`mv director` 以外である。`vocals` や `lead vocals`、`backing vocals` は演奏側に残す。リードボーカルは、スプレッドシートの `vocal` 列から作った役割 `vocal` だけである。パート列の歌唱表記と重複しても、`vocal` 列の主・補助はどちらも残す。

アートワークは曲ではなくリリースのクレジットである。`billing` はない。

オリジナルは人物テーブルには入っていない。名前だけを返す。画面は、オリジナルが無いときと、1件だけで `name` が `artist` と一致するときは出さない。それ以外は出す。

発売日は `YYYY-MM-DD` である。`year` は、その日付の年である。

備考と出典は、データベースに入っている文字列のまま返す。出典が `-` または空のときは `null` にする。画面は備考を `/` で箇条書きにし、出典が `null` のときは出さない。

`playing` は返さない。演奏は、パートと `musician` のクレジットで足りる。

並びは、`data/seed/track-credits.json` と `data/seed/release-credits.json` に出てくる順である。同じ人物の複数の役割は、その順で1つにまとめる。

次の JSON は形の例である。`id` の番号は、実データの番号ではない。

```json
{
  "id": 10,
  "title": "Love Me Do",
  "artist": "The Beatles",
  "originals": [{ "name": "The Beatles" }],
  "songwriters": [
    { "person": { "id": 1, "name": "Lennon-McCartney" }, "billing": "primary" }
  ],
  "vocals": [
    { "person": { "id": 2, "name": "Paul McCartney" }, "billing": "primary" },
    { "person": { "id": 3, "name": "John Lennon" }, "billing": "secondary" }
  ],
  "performers": [
    {
      "person": { "id": 3, "name": "John Lennon" },
      "roles": ["vocals", "harmonica"]
    },
    {
      "person": { "id": 2, "name": "Paul McCartney" },
      "roles": ["bass"]
    }
  ],
  "producers": [
    { "person": { "id": 4, "name": "George Martin" }, "billing": "primary" }
  ],
  "engineers": [],
  "artwork": [
    {
      "person": { "id": 5, "name": "Robert Freeman" },
      "roles": ["photography"]
    }
  ],
  "filmDirectors": [],
  "mvDirectors": [],
  "release": {
    "catalogCode": "BE-S-01",
    "title": "Love Me Do",
    "format": "Single",
    "releaseDate": "1962-10-05",
    "year": 1962,
    "label": "Parlophone",
    "country": "UK",
    "category": "Beatles",
    "icon": "BE",
    "path": "beatles"
  },
  "disc": 1,
  "side": "A",
  "number": 1,
  "remarks": "備考 / そのまま",
  "source": null
}
```

## 公開中の画面との対応

| 画面                 | レスポンス                                               |
| -------------------- | -------------------------------------------------------- |
| 見出し               | `title`                                                  |
| パンくずのカテゴリ   | `release.category`、`release.path`                       |
| アーティスト         | `artist`                                                 |
| オリジナル           | `originals`                                              |
| 作者                 | `songwriters`                                            |
| リードボーカル       | `vocals`                                                 |
| 演奏                 | `performers`                                             |
| プロデューサー       | `producers`                                              |
| エンジニア           | `engineers`                                              |
| アートワーク         | `artwork`                                                |
| ディレクター（映画） | `filmDirectors`                                          |
| ディレクター（MV）   | `mvDirectors`                                            |
| 収録作品             | `release.title`、`release.catalogCode`、`release.format` |
| 曲順                 | `number`、`disc`、`side`                                 |
| 発売日               | `release.releaseDate`、`release.year`                    |
| レーベル             | `release.label`、`release.country`                       |
| 備考                 | `remarks`                                                |
| 出典                 | `source`                                                 |

## 詳細の項目から曲一覧へ

クレジットの人名リンクは、人物と表示欄の両方で曲一覧を絞る。
作者、リードボーカル、制作・監督欄は `person` と `role` を指定する。
演奏は `person` と `roleGroup=performance`、アートワークは `person` と `roleGroup=artwork` を指定する。
演奏パートやアートワークの担当名が複数あっても、人名リンクはどれか1つに限定しない。
アートワークは、該当するクレジットを持つリリースの収録曲が対象になる。

アーティスト名は表示されているアーティスト表記、オリジナル名は原曲欄の個々の名前に完全一致する曲に絞る。収録作品はカタログ番号で絞るが、画面には作品名と形式だけを出す。曲一覧の作品名とアーティスト名にも同じルールを使う。発売日は表示のみで、年のリンクが年で絞る。

収録作品の絞り込みでは、パンくずと title に `収録作品：Please Please Me（アルバム）` のように出す。カタログ番号は URL と API のキーにだけ使う。番号が無い作品は一覧を 404 にする。番号はあるが他の条件と合わせて該当がないときは、パンくずと条件表示は残し、曲は 0 件にする。

検索窓のフリーワード検索は、これらの項目を横断する。人物名を欄に関係なく探す場合にも使え、曲名や備考などの部分一致も含む。

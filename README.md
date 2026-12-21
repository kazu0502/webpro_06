# MHXX関連システム

Webプログラミングの課題で作成したモンスター図鑑・武器図鑑・クエスト管理です。3つの機能でデータの一覧表示・詳細表示・登録・編集・削除ができ、クエスト管理ではクリア状況も記録できます。

## 起動方法

Node.jsとnpmを用意し、`webpro_06` フォルダで次のコマンドを実行します。

```sh
npm ci
node app_mhxx.js
```

ブラウザーで [MHXXトップページ](http://localhost:8080/mhxx) を開きます。終了するには、起動したターミナルで `Ctrl+C` を押します。再起動するとデータは初期状態に戻ります。

## 仕様書とマニュアル

| 種類 | 文書 |
| --- | --- |
| 開発者向け | [モンスター図鑑](docs/developer/monsters.md)・[武器図鑑](docs/developer/weapons.md)・[クエスト管理](docs/developer/quests.md) |
| 管理者向け | [3システム共通の仕様書](docs/administrator.md) |
| 利用者向け | [クエスト管理の操作マニュアル](docs/user-manual.md) |

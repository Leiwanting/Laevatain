<p align="center">
  <img src="LsCT_logo_clean.svg" alt="LsCT" width="360">
</p>

<h1 align="center">Laevatain_sky's Cryptography Toolbox</h1>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" height="28">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" height="28">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" height="28">
  <img src="https://img.shields.io/static/v1?label=Post-Quantum&message=ML-KEM%20%2F%20ML-DSA%20%2F%20SPHINCS%2B&color=7b3fa1&labelColor=555&style=for-the-badge" alt="Post-Quantum: ML-KEM / ML-DSA / SPHINCS+" height="28">
  <img src="https://img.shields.io/static/v1?label=Vectors&message=RFC%20%2F%20NIST%20%2F%203GPP&color=0b7a52&labelColor=555&style=for-the-badge" alt="Vectors: RFC / NIST / 3GPP" height="28">
  <img src="https://img.shields.io/static/v1?label=i18n&message=12%20Languages&color=e07b39&labelColor=555&style=for-the-badge" alt="i18n: 12 Languages" height="28">
  <img src="https://img.shields.io/badge/License-AGPL--3.0--only-orange?style=for-the-badge&logo=gnu&logoColor=white" alt="AGPL-3.0-only" height="28">
  <img src="https://img.shields.io/badge/Version-4.8.11--b257-1a56a8?style=for-the-badge" alt="4.8.11 b257" height="28">
  <img src="https://img.shields.io/badge/Offline-No--CDN-0f6d5c?style=for-the-badge" alt="Offline" height="28">
</p>

---

[English](README.md) | [简体中文](README_zh-CN.md) | **日本語** | [한국어](README_ko-KR.md)

<!-- 上部のワードマークはリポジトリ内相対パスの SVG（LsCT_logo_clean.svg、純 path、フォント依存ゼロ）で、ネットワークに接続しません。徽章は shields.io がクエリ付き URL から返す SVG 画像を Markdown の <img> で埋め込んだものです。すべてドキュメント表示専用で、index.html は読み込みません。実行時は引き続き外部リンクゼロ・アップロードゼロです。 -->

## 暗号化 / 復号ツールボックス

**純フロントエンドでオフライン動作する**暗号ツールボックスです。単一ページの HTML アプリで、バックエンド不要・ネットワーク不要・データのアップロードは一切ありません。

現在 **635 件のアルゴリズム**を内蔵（32 分野。正式な件数は `算法清单.txt` の `TOTAL|635` に準拠）。符号化、ハッシュ、対称暗号、非対称暗号、耐量子、楕円曲線と高等代数、しきい値暗号、認証付き暗号、チェックサム、および 18 種のコード難読化を網羅します。

- **ライセンス**：**AGPL-3.0-only**（GNU AGPL v3 全文は `LICENSE`。§13 のネットワーク条項は SaaS を対象。第三者コンポーネントは各自のライセンスを保持。`THIRD_PARTY_NOTICES.md` 参照）
- **商用ライセンス**：現在**提供していません**。著作権者が将来開放する場合は別途告知します
- **第三者由来**：`THIRD_PARTY_NOTICES.md` 参照
- **バージョン**：`4.8.11 / b257`（2027-01-01、VERSION / version.js 参照。SemVer 準拠、コード名なし）
- **正式名称**：`Laevatain_sky's Cryptography Toolbox`（12 言語すべてで翻訳しません）

> **ライセンス変更の経緯**：b202 でオリジナル部分を MIT から GPL-3.0-only へ、今回さらに **AGPL-3.0-only**
> （GNU Affero GPL v3）へ変更し、GPLv3 の SaaS 抜け穴を塞ぎました。GPLv3 のソース提供義務は「頒布」で発生するため、
> 本プロジェクトをホスティングサービスとして提供しても発生しませんでしたが、AGPLv3 の **§13 Remote Network Interaction** は
> 改変版がネットワーク経由で提供される場合、Corresponding Source を提供することを明示的に要求します。
> ルートの `LICENSE` は FSF 公式 `agpl-3.0.txt` の逐字全文（34,523 B / sha256 `0d96a4ff…`）で、
> **改変してはいけません**。末尾の「How to Apply」付録にある `or later version` は FSF の汎用テンプレート例にすぎず、
> 本プロジェクトの許諾ではありません。`-only` の扱いと LICENSE 全文の検証方法は `NOTICE` を参照してください。
> `CryptoJS/` 配下の各 JS ファイル先頭には
> `SPDX-License-Identifier: AGPL-3.0-only` と §13 ネットワーク条項を明記しています。唯一の例外は
> 第三者 vendor の `CryptoJS/luaparse.js`（MIT）で、**再ライセンスしていません**。ヘッダにその旨を明示しています。
> その他の第三者コンポーネント（Botan / liboqs / PQClean / arkworks / Google Adiantum など）は
> 引き続き各自の原ライセンスで保持し、`THIRD_PARTY_NOTICES.md` に逐項記載しています。
> **現在の許諾は AGPL-3.0-only のみで、商用例外はありません**。将来デュアルライセンスを開放する場合は別途告知します。

---

## クイックスタート

ブラウザで `index.html` を開くだけです。**ビルド不要、サーバー不要**です。

```
git clone <リポジトリURL>
cd <リポジトリディレクトリ>
# index.html をダブルクリックするか、以下を実行:
python3 -m http.server 8000   # その後 http://localhost:8000 を開く
```

> 一部のブラウザは `file://` 配下で WebCrypto を制限します。「SHA-384 が利用できません」等の表示が出た場合は、
> 上記のローカルサーバー方式で開いてください。

---

## 主な特徴

- **純フロントエンド**：すべての演算はブラウザ内で完結し、鍵と平文は**端末から出ません**
- **オフライン動作**：CDN に依存せず、ネットワーク要求もしません（README の徽章はドキュメント画像で実行時には読み込みません）
- **635 アルゴリズム / 32 分野**：古典暗号から耐量子まで（ML-KEM / ML-DSA / SPHINCS+ / HQC / sntrup761 / McEliece 全 5 パラメータ / FrodoKEM（640/976/1344） / Falcon 検証・署名・鍵生成 / XMSS / LMS / BIKE / age v1 / AEGIS-128L·AEGIS-256 / ZUC-128-EEA3·EIA3 / MARS-128·192·256）。さらに 18 種のコード難読化（C++/Java/Python/JS/HTML/CSS/Lua/Shell/WASM/Rust/PHP/Perl/Tcl/Awk/SQL/Makefile/jq/sed）
- **国密を完全収録**：SM2（署名 / 暗号化 / 鍵交換）、SM3、SM4、SM9（識別ベース暗号）、ZUC-128
- **公式ベクトルで検証**：中核アルゴリズムは RFC / NIST / BIP / 3GPP / 公式参照実装と照合
- **内蔵セルフテスト**：画面のボタンひとつで各アルゴリズムの可用性を一括確認

---

## アルゴリズム網羅

下表は `算法清单.txt` の 32 分野別集計で、合計 **635**（ファイル末尾の `TOTAL|635` と一致）。
b202 で追加した SIPHash-128、TupleHash、ParallelHash、Makefile/jq/sed 難読化なども算入済みです。

| 分野 | 件数 | 代表 |
|---|---|---|
| エンコード | 29 | Base64/32/58/85/91、Bech32/32m、BIP-39、Punycode、CBOR |
| 古典暗号 | 6 | ヴィジュネル、Atbash、アフィン、レールフェンス、Playfair、ベーコン |
| 一方向ハッシュ | 108 | SHA-2/3、BLAKE2/3、SM3、Streebog、Skein、Tiger、Whirlpool、Argon2、RIPEMD 全族、SipHash、TupleHash、ParallelHash、KT128/256 |
| 対称暗号 | 144 | AES/ARIA/Camellia/SM4/Serpent/Twofish、Adiantum、Ascon、ChaCha20、MARS、LEA、HCTR2、FPE |
| 非対称暗号 | 40 | RSA-OAEP/PSS、SM2、SM9、IBE、SPAKE2+、SRP-6a、HPKE、NaCl box、age |
| デジタル署名 | 9 | ECDSA、DSA、SM2 署名、PASETO v2/v4.public |
| 鍵ツール | 6 | keygen（19 種）、鍵導出、X25519、TLS 1.3 HKDF-Expand-Label、age keygen |
| チェックサム | 10 | CRC-8/16/24/32/32C/64、Adler32、FNV-1a |
| 耐量子暗号 | 71 | ML-KEM/DSA、SPHINCS+、HQC、sntrup761、McEliece（全 5 パラメータ）、FrodoKEM、BIKE、MAYO、MQOM |
| 楕円曲線と高等代数 | 29 | BLS12-381/377、BN254、Ed448/X448、KZG、Verkle、Bulletproofs |
| 分散・しきい値暗号 | 13 | Shamir 分割/復元、Feldman VSS、Pedersen DKG、GG18/CGGMP21 の 9 個の Π 証明 |
| 認証付き暗号 | 21 | Ascon-128a、AES-128/192/256-EAX、AEGIS、Deoxys、OCB、XEX など |
| 鍵導出 | 3 | MTProto 2.0 / 1.0 KDF、bcrypt-pbkdf |
| 耐量子（署名・鍵生成） | 30 | Falcon 検証/署名/鍵生成、XMSS、LMS、SLH-DSA |
| コード難読化（18 種） | 92 | C++ / Java / Python / JS / HTML / CSS / Lua / Shell / WASM / Rust / PHP / Perl / Tcl / Awk / SQL / Makefile / jq / sed |
| **合計** | **635** | `TOTAL|635` と一致 |

完全な一覧は `算法清单.txt`（プロジェクトルート、実測時間付き）を参照してください。

---

## 検証と品質

本プロジェクトは「**権威あるベクトルがなければ公開しない**」原則を採っています。

- **RFC / NIST CAVP / BIP / 3GPP / 公式参照実装**のテストベクトルを優先
- 公式ベクトルが入手できない場合は、公式 C 参照実装をサンドボックス内でコンパイルして自前で生成（McEliece、FrodoKEM、sntrup761、Adiantum など）
- 重要アルゴリズムは**双方向**検証：自己往復だけでなく、独立実装（Python `gmalg`、`pycryptodome`、Botan、Google Adiantum など）とバイト単位で交叉照合

テストスクリプトはリポジトリ内の `t_*.js` で、Node から直接実行できます。`testvectors/` に固定した公式ベクトルを格納しています。
`CryptoJS/` 配下のスクリプトは `index.html` の読み込み順に `bundle-*.js` へ結合され、
`testscript/t_bundle.js` が bundle とソースの逐バイト一致を検証します。

---

## ⚠️ セキュリティ上の免責

**本プロジェクトは暗号の学習と実装検証のためのツールであり、本番環境向けのセキュリティ製品ではありません。**

1. 一部アルゴリズムは**安全でないと判断されています**（DES、RC4、MD5、SHA-1、CAST5、RC2、Tiger など）。
   過去データの互換性 / 教育用対比のためだけに残しており、画面内で警告を表示しています。**新しいシステムには使わないでください**。
2. 専門のセキュリティ監査は受けていません。
3. 乱数はブラウザの `crypto.getRandomValues` に依存します。機微度の高い場面では専門の暗号ライブラリを使ってください。
4. 耐量子アルゴリズムの一部パラメータは標準化途中です。実装は公式参照版に準拠します。
5. **コンプライアンス上のリスクは事前に評価してください**。本プログラムは AGPL-3.0 第 15–17 条「**いかなる保証も提供しない**」に基づき提供され、
   作者は一切の損害について責任を負いません（全文は `LICENSE`）。

---

## 🛡 脅威モデル（サイドチャネル）

本プロジェクトは**サイドチャネル防御を提供しません**。何が緩和され、何が回避できないかを正直に記し、
「正しく暗号化・復号できる」ことを「攻撃に耐える」と誤解しないようにするための節です。

### 緩和済み（アルゴリズム層）

| 箇所 | 元のリスク | 対処 |
|---|---|---|
| Blowfish の π 定数 | 実行時に BigInt で π を展開すると、精度不足で**非標準の定数**が静かに生じる。暗号化・復号と自己往復は通るのに他実装と相互運用できない | 標準の 8336 bit 16 進展開をハードコードし、起動時に 4 つのアンカー値と P / S / 全体の 3 つの FNV-1a チェックサムを検証 |
| べき乗剰余 `modPow` | 古典的な平方-乗算は**指数ビットが 1 のときだけ乗算**するため、分岐が秘密鍵ビットに依存し、高精度計時で識別できる | **Montgomery ladder** に変更。毎ステップ必ず 2 回の乗算と 1 回の定数時間選択（`x1 ^ (m & (x1 ^ x2))`）を行い分岐漏洩を除去 |
| IDEA `ideaMul` | `a === 0` と `x < 0` の分岐が入力データで変化 | すべてマスク演算（`v & -(cond)`）に書き換え、実行経路を入力非依存に |

### 回避不能（JS 実行時層）

以下は**実装の不具合ではなく JavaScript という言語固有の制限**であり、純 JS の暗号ライブラリはすべて同じ状況にあります。

1. **BigInt 演算は定数時間ではありません**。アルゴリズム層で分岐を消しても、エンジン内部の乗算・剰余の所要時間はオペランドの大きさで変化し、コードから制御できません。
2. **S ボックス参照のキャッシュ・サイドチャネルは防げません**。JS は配列のメモリ配置を制御できず、`prefetch` に相当する手段もないため、ヒット/ミスの時間差は Flush+Reload 系の攻撃に利用されます。
3. **JIT コンパイルと GC が入れるノイズは制御不能**で、同じコードを複数回実行しただけでも時間分布は安定しません。
4. **楕円曲線のスカラー倍算は依然として変時です**。現在すべて「倍点＋条件付き加点」の素朴な実装のまま
   （SM2 / SM9 / BLS12-377 / BN254 / Ed25519 / X448 など）で、**Montgomery ladder には未変更**です。
   変更には曲線ごとの条件交換と無限遠点の処理が必要でリスクが高いため別途日程を組んでいます。それまでこれらの曲線演算の所要時間は秘密鍵ビットに依存します。

したがって、アルゴリズム層で分岐漏洩を除去しても、**タイミング攻撃耐性を主張することはできません**。

### 結論

- ✅ 適する：学習、教育、実装検証、オフラインデータ処理、他実装との相互運用性テスト。
- ❌ 適さない：攻撃者が**同一端末で高精度の計時コードを実行できる**場面（悪意あるスクリプトと `SharedArrayBuffer` タイマーの組など）、および物理 / サイドチャネル攻撃への耐性が必要な本番環境。

> 真にサイドチャネル耐性が必要なら、監査済みのネイティブ暗号ライブラリ（libsodium、OpenSSL の定数時間実装など）を使ってください。
> ブラウザ JavaScript ではありません。

---

## 第三者由来とライセンス

実装にあたっては Botan、Google Adiantum、Ascon 公式参照、BLAKE2 公式参照、liboqs、PQClean、
arkworks-rs、RHash、gmalg、TES、ocb3 などの**定数表と公式テストベクトル**を参考にし、
さらに RFC / NIST / IEEE / BIP / 3GPP の規範的数値を用いました。

詳細は `THIRD_PARTY_NOTICES.md` に、原ライセンスと適合性を逐項記載しています。
オリジナル部分を AGPL-3.0-only へ変更した後も、第三者コンポーネントは**各自の原ライセンスのまま**です。
MIT / BSD / CC0 などの寛容なライセンスのコンポーネントは AGPL-3.0-only 作品に組み込めますが、それは再ライセンスには当たりません。
`CryptoJS/luaparse.js` は同梱する第三者 MIT vendor で、ヘッダにライセンス例外を明示しています。
著作権帰属、`-only` の扱い、ワードマークのフォント帰属、`LICENSE` 全文の検証コマンドは `NOTICE` を参照してください。

なお、アルゴリズムのパラメータ（S ボックス、曲線パラメータ、NIST 定数など）は標準化団体が公開した**規範的数値**、
すなわち事実データであり、著作権の対象になりません。

---

## README の徽章について

上部のワードマーク `LsCT_logo_clean.svg` は**リポジトリ内相対パス参照**（Inter Display Bold をアウトライン化、
純 path、フォント依存ゼロ）で、ネットワークに接続しません。下のカラフルなカプセルは [shields.io](https://shields.io) の
**静的徽章**です。クエリ付き URL が SVG 画像を返すので、Markdown では `![説明](URL)` または HTML `<img src="URL">` で
埋め込み、GitHub / GitLab が README を描画する際に表示されます。例：

```
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
```

「左グレー・右カラー」の二段で長い内容を出す場合は `static/v1` のクエリ形式を使います
（例：`LICENSE | LGPL-3.0`、`CODE SIZE | 5.3 MiB`）。上部の新しい徽章 3 個がこの形式です：

```
![Post-Quantum](https://img.shields.io/static/v1?label=Post-Quantum&message=ML-KEM%20%2F%20ML-DSA%20%2F%20SPHINCS%2B&color=7b3fa1&labelColor=555&style=for-the-badge)
![Vectors](https://img.shields.io/static/v1?label=Vectors&message=RFC%20%2F%20NIST%20%2F%203GPP&color=0b7a52&labelColor=555&style=for-the-badge)
![i18n](https://img.shields.io/static/v1?label=i18n&message=12%20Languages&color=e07b39&labelColor=555&style=for-the-badge)
```

- `badge/左文字-右文字-色` がカプセルの内容と底色を決めます。`--` は文字内のハイフンを表します
- `static/v1` は `label` + `message` + `color` + `labelColor` を個別に渡すため、長い文字列でハイフンのエスケープに悩みません。
  空白は `%20`、`/` は `%2F`、`+` は `%2B`
- `logo=html5` / `logo=javascript` / `logo=css3` は Simple Icons 由来、`logoColor` がアイコン色
- `style=for-the-badge` は大きい丸角カプセル。`flat` / `flat-square` / `plastic` もあります
- 完全オフラインにするなら、返ってきた SVG を `badge-html5.svg` として保存し、`![HTML5](badge-html5.svg)` の相対パスに切り替えます
- ワードマークも同様で、リポジトリ内の `LsCT_logo_clean.svg` 自体がオフラインのベクタファイルです

これらの徽章は **README にだけ存在**し、`index.html` が読み込むことはありません。「ゼロ CDN / ゼロアップロード」の実行時保証には影響しません。

**i18n の範囲**（`12 Languages` の実際の意味。未訳を既訳と見せないための表）：

| 内容 | 範囲 |
|---|---|
| UI シェル（260 キー：ボタン / ラベル / エラー / ナビ） | 12 言語すべて：簡体字・繁体字中国語、英、日、韓、仏、独、露、西、葡(BR)、伊、インドネシア語 |
| 3 つの `<details>` 長文、フォントクレジット、免責事項 | **6 言語**：中 / 英 / 西 / 葡 / 伊 / インドネシア語。日 / 韓 / 仏 / 独 / 露は英語にフォールバック |
| 578 件のアルゴリズム説明（`Multilingual/i18n_algo*.js`） | 8 列のまま。es / pt-BR / it / id は `I18N.algoInfo` で英語にフォールバック |
| README ドキュメント | **4 言語**：`README.md`（英語・既定）、`README_zh-CN.md`、`README_ja-JP.md`、`README_ko-KR.md`。徽章下の区切り線の後に行内リンクで切替 |

長文とアルゴリズム説明は**機械翻訳しません**。半端な訳は英語フォールバックより誤解を招きます。欠訳時のフォールバックは
「現在の言語 → 英語 → 中国語」で、`undefined` や空文字を描画することはありません。アルゴリズム名、モード略称、製品正式名称は
12 言語で同じ文字列を使い、公式文書と乖離しないようにしています。`ar` / `he` などの RTL 言語は `dir` とレイアウトの変更も必要で、別の回合です。

---

## ディレクトリ構成

```
index.html                     メイン画面
style.css                      スタイルシート
Encryption_and_decryption_logic.js   主ロジックとアルゴリズム登録
crypto_*.js                    各分野の実装（index.html の読み込み順）
b377_*.js                      BLS12-377 ペアリングと hash-to-curve
bls_const.js / pqc_*.js        ペアリング定数と耐量子コア
CryptoJS/                      中核スクリプト（各ファイル先頭に AGPL-3.0-only と §13 を明記）
bundle-*.js                    上記を読み込み順に結合したもの
version.js / VERSION           バージョンの単一情報源
算法清单.txt                   635 件の完全一覧（TOTAL|635）
LICENSE                        GNU AGPL v3.0 全文（FSF 公式 .txt 逐字、34,523 B）
THIRD_PARTY_NOTICES.md         第三者由来とライセンス
NOTICE                         著作権 / -only の扱い / LICENSE 検証
testvectors/                   固定した公式ベクトル
t_*.js                         テストスクリプト（Node で実行）
README.md / README_zh-CN.md / README_ja-JP.md / README_ko-KR.md   4 言語ドキュメント（徽章下の行内リンクで切替）
```

---

## 謝辞

- 仕様とテストベクトルを公開した各標準化団体（IETF、NIST、IEEE、3GPP、BIP）
- 上記オープンソース暗号ライブラリの作者各位
- 開発は Laevatian が主導し、実装と検証は AI との協働で行いました

Copyright (C) 2026 Laevatain_sky (Laevatian) · オリジナル部分は **AGPL-3.0-only**、全文は `LICENSE`。

## 反難読化パラメータ（任意、通常は空欄で可）

> Lua 難読化では毎回**補助変数名をランダム化**します（エンジン自体は検証用に
> 決定的なまま）。`seed=123` で前回のファイルを再現できます。`names=_ovoy` は
> **最初の**補助名のみ変更します。特定の名前は `names=_z7nb:_ovoy`、
> 全ては `prefix=Foo` を使ってください。

難読化産物で「復号」を押すと自動的に復元します。パラメータ欄が必要なのは、産物が途中で切れている、
デコーダが削除されている、あるいは値を強制指定したい場合だけです：

- `xor=.. xorq=.. xorstep=31 xorpad=2 xoroff=..`（XOR 文字列プール）
- `iv=165 a=37 b=71`（Chain / Affine）、`layers=3 perm=1,4,3,2,5`（Onion / VM）
- `order=0,5,4,1,2,3 start=2 keep=1`（制御フロー平坦化 / FSM）
- `names=_jjh7:myA` / `names=myA,myB` / `prefix=Foo`（変数名のカスタマイズ）
- `report=1 lang=lua`（復元レポートを付与、コメント記号を指定）

実行時層は「圧縮・リネーム後の等価ソース」までしか復元できず、元の入力ファイルではありません。識別子の対応、コメント、
空白、元のブロック構造は産物に保存されません。扱うのは LsCT 自家の産物のみで、産物コードは実行せず、純 JS・ネットワークゼロです。

## 変数名のカスタマイズ（難読化・反難読化共通）

LsCT のソース難読化は `_k64a` / `_z7nb` / `_jjh7` のような内部短名をランダムに生成します。
**パラメータ欄**に以下を入力すると任意の名前に置き換えられます。空欄なら産物は元と逐バイト一致します。

- `names=_z7nb:myCheck,_k64a:myQ` —— `old:new` の厳密対応
- `names=LaevatainAwA,Laevatain_sky` —— 産物内の補助名の出現順に順番に命名
- `prefix=Laevatain` —— すべて `Laevatain_1`, `Laevatain_2`, … に変更
- `rename=myA,myB` —— 反難読化側の別名。復元結果の文字化けした局所名を変更（`report=1` で `old→new` を確認可）

**難読化エントリ**では生成時に直接カスタム名へ、**反難読化エントリ**（`deobf`）では復元結果の名前を一括変更します。
両側で同じ語彙的に安全な置換を共有し、文字列リテラルとコメント内の同名テキストはそのまま保ち、ペイロードのバイトは動かしません。
コード領域の LsCT ランダム短名だけを変更し、`_Ls*` の固定デコーダ骨格と `_G`/`_VERSION`/`_ENV` は保護するため、変更後も反難読化は正常に動きます。
新しい名前は正当な Lua 識別子で、キーワードでなく、産物内の既存識別子と衝突せず、互いに重複しない必要があります。
不適格なものはスキップされます。純 JS、ネットワークゼロ、TS/WASM/CDN なし、産物コードは実行しません。

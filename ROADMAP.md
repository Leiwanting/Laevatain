# 加密工具箱 · 待办清单 / 路线图（ROADMAP）

> 适用版本：**v4.10.0+b262**（2027-01-02）
> 现状：**645** 条算法条目（`算法清单.txt` · `TOTAL|645`）· **32** 个分类 · **24** 个加密模式（`index.html` 的 mode 下拉）
> 本清单只做规划，**不改动工具箱**。
> 上一版写于 219 条时期（2025 年）；本版按 635 条重写：旧项逐条对账 → 未完成项保留 → 新增更多预告。

---

## 0. 与上一版（219 条时期）对账

### 0.1 上一版「用户指定 15 组」现状

| # | 项目 | 现状 |
|---|---|---|
| 1 | AES-SIV / AES-KWP | ✅ `aes-siv` / `aes-kwp` |
| 2 | 确定性 ECDSA（RFC 6979） | ⚠️ 代码在 `CryptoJS/crypto_det_sig.js`（`dsa-det` / `ecdsa-det-*` / GOST R 34.10-2001），但**没进 manifest / bundle / index.html**（`bundle-algo.js` 159 文件，CryptoJS 有 165 个文件）→ 待接线 |
| 3 | XMSS / LMS | ✅ `xmss-*` / `lms-*` |
| 4 | SPECK / Simon | ✅ 各 5 档 + `simeck32/64` |
| 5 | PRESENT / GIFT | ✅ `present80/128`、`gift64/128` |
| 6 | LEA | ✅ `lea128/192/256` |
| 7 | Grøstl / JH | ❌ 仍未做 |
| 8 | Tiger / HAVAL | Tiger ✅（`tiger192/160/128`）· HAVAL ❌ |
| 9 | OPAQUE | ❌ 仍未做 |
| 10 | SM4-GCM / SM4-CCM | ❌ 只有 `sm4` 裸块 |
| 11 | ZUC-256 | ✅ `zuc256` |
| 12 | AEGIS-128L / AEGIS-256 | ✅ `aegis128l`、`aegis256aead`，另加 X2/X4 并行变体 4 条 |
| 13 | Picnic | ❌ 仍未做 |
| 14 | McEliece 更多参数集 | ✅ 348864 / 460896 / 6688128 / 6960119 / 8192128（各带 keygen） |
| 15 | FrodoKEM 更多参数集 | ⚠️ SHAKE 三档齐（640/976/1344）✅；**AES 变体还没有** |

### 0.2 上一版「候选」现状

**高优先**：Falcon ✅（`falcon-keygen/sign/verify`）· AEGIS ✅ · AES-KWP ✅ ·
IGE / BiIGE ✅（已是模式）· Picnic ❌ · 确定性 Ed25519 ❌

**中优先**：ECVRF ✅（P-256 / Ed25519 各 3 条）· Threefish / Skein ⚠️ 只有 512 ·
RSA 盲签名 ❌ · Ed25519 批量验签 ❌ · SPAKE2（非增强）❌ 只有 SPAKE2+ ·
Pedersen 承诺 ✅（Verkle 系）· Sigma 协议 ❌ · Sakai-Kasahara IBE ❌ · Cramer-Shoup ❌

**低优先（全清）**：Rabbit ✅、HC-128 ✅、SNOW 3G ✅、KASUMI ✅、Trivium ✅、
Base45 / Base62 / Base91 ✅、Quoted-printable ✅、Punycode ✅

### 0.3 后量子现状

| 项目 | 状态 |
|---|---|
| ML-KEM（512/768/1024） | ✅ |
| ML-DSA（44/65/87） | ✅ |
| SLH-DSA（SPHINCS+） | ✅ |
| HQC（128/192/256） | ✅ |
| Falcon / FN-DSA | ✅ 已完成 |
| Classic McEliece | ✅ 5 个参数集 + keygen |
| FrodoKEM | ⚠️ 只有 SHAKE 3 档（AES 变体缺） |
| sntrup761 | ✅ |
| BIKE（L1/L3/L5） | ✅ |
| NTRU（HPS×3 / HRSS / LPRime×3） | ✅ |
| Saber / LightSaber / FireSaber | ✅ |
| MAYO（1/2/3/5）、UOV、SNOVA、QR-UOV、MQOM、CROSS | ✅ |
| **Picnic** | ❌ 仍未做 |
| **SQIsign** | ❌ 未做 |
| **SDitH / FAEST / ALTEQ / LESS** | ❌ 未做 |
| SIKE / Rainbow / GeMSS | ✅ 已做（b262 / 4.10.0；SIKE、GeMSS 为缩比教学参数，Rainbow 为 I-Classic 官方参数；均打 Warning） |

### 0.4 加密模式现状（24 个，上一版的 4 项指定全部已加）

CBC / ECB / CFB / OFB / CTR / XTS / XEX / GCM / CCM / SIV / EAX / OCB / GCMSIV /
PCBC / LRW / CTS-CS1 / CTS-CS2 / CTS-CS3 / CFB8 / CFB1 / **IGE** / **biIGE** / KW / KWP

填充：PKCS7 / PKCS5 / ISO10126 / X923 / ISO7816 / TBC / ESP / Zero / None。

---

## 一、旧账未清（现在还挂着的）

### 1.1 算法

- **Grøstl、JH**（SHA-3 决赛剩余两个）
- **HAVAL**
- **OPAQUE**（RFC 9807 / CFRG）
- **SM4-GCM / SM4-CCM**（国密配套，现在只有 `sm4` 裸块）
- **Picnic**（后量子签名）
- **FrodoKEM-AES**（640 / 976 / 1344）
- **确定性 Ed25519**、**Ed25519 批量验签**
- **RSA 盲签名（RFC 9474）**
- **Sigma 协议族**（Schnorr NIZK / Chaum–Pedersen / DLEQ）
- **Sakai–Kasahara IBE**、**Cramer–Shoup**
- **SPAKE2**（非增强版，RFC 9382）
- **Threefish-256 / Threefish-1024**、**Skein-256 / Skein-1024**（当前只有 512）

### 1.2 工程 / 流程（上一版留下的 14 条）

1. dist ↔ work 同步检查（反复出事）
2. dist 目录脏：481 个 `_bak` 历史备份
3. `BUILD_INFO.algos` 版本号校验
4. 公平测速全量重跑
5. `<script>` 标签引用检查（`t_all.js` 已有，纳入打包前必跑）
6. 输入框开关扫描（`key:true` 与标签一致）
7. 说明长度 ≤ 200 字
8. 打包脚本先删后建
9. 模式列表 UI 参数机制改造（宽块模式 AD/tweak 参数）
10. 算法 ↔ 模式去重（`aes-gcm-siv` 等）
11. work 目录清理
12. 界面版本号同步
13. 测试向量固化保持
14. 搜索相关性回归

> 以上 14 条是上一版在旧工作区（`/data/workspace`）里记的；本仓库（git）范围内只能核实到部分。
> 第 9 条已因 IGE/biIGE/XEX/GCMSIV 的落地做了一部分；第 10 条 `aes-gcm-siv`（算法条目 + GCMSIV 模式）仍是一对同名不同实现。

### 1.3 本轮新发现

- **`CryptoJS/crypto_det_sig.js` 是孤儿文件**：实现了确定性 DSA / ECDSA（RFC 6979）与 GOST R 34.10-2001，
  但不在 `build/_bundle_manifest.json`、`index.html`、`bundle-algo.js` 里 → 页面加载不到。
  要么接上（MINOR），要么删掉。
- **CryptoJS 人工通读进度：清单 71–162 还有 92 个文件没读**（上版 `审查进度.md` 口径，b259 读到第 7 批 51–70）。
- **Deno Lint 自动 Issue bot 已上线**（`.github/workflows/deno-lint-issue.yml`，b260 把 16 个问题清零并关了 #4）。

---

## 二、新预告（2026–2027 路线）

### P0 · 下一两批（v4.9.0 候选，MINOR）

1. 继续 **CryptoJS 通读** 71–162（第 8 批 71–80 起，每批 10 个文件）
2. **接线 `crypto_det_sig.js`**（RFC 6979 确定性 DSA/ECDSA、GOST R 34.10-2001）
3. **Picnic**（后量子签名，ZKB++ / Picnic3 参数集，有官方 KAT）
4. **Grøstl / JH**（SHA-3 决赛）
5. **HAVAL**、**OPAQUE**
6. **SM4-GCM / SM4-CCM**
7. **FrodoKEM-AES** 三档
8. **RSA 盲签名（RFC 9474）**
9. **Sigma 协议族**（Schnorr NIZK / Chaum–Pedersen / DLEQ）
10. **Threefish-256/1024、Skein-256/1024**

### P1 · 中期

- **SQIsign**（NIST 额外签名候选，同源）
- **SDitH / FAEST / ALTEQ / LESS**（NIST 额外签名第二轮）
- **MuSig2**、**BIP-341 Taproot 输出密钥**（已有 BIP-340 Schnorr）
- **MLS（RFC 9420）密钥日程**
- **轻量分组密码再补**：PRINCE / Midori / SPARX / Piccolo / KNOT
- **流密码再补**：Grain-128AEAD / MICKEY 2.0 / WG-8
- **哈希再补**：LSH / MD6 / RadioGatún
- **编码再补**：Base32768 / multibase / z85 / UTF-7
- **协议/容器**：CMS（PKCS#7）解析、WebAuthn attestation 验签
- **零知识**：Groth16（BN254）、PLONK（有 KZG 基础了）
- **同态**：BFV / CKKS 演示（Paillier 已有）
- **门限**：CGGMP21（GG20 已有）、DKLs、Lindell17
- **校验和/错误检测**：CRC-64 / XXH3?（按需）

### P2 · 远期（大块头）

- **VDF**（Wesolowski / Pietrzak）
- **时间锁加密**（time-lock puzzles）
- **白盒 AES**
- **全同态加密**（BFV / TFHE 完整演示）
- **后量子更多 KEM**：NTS-KEM / HQC 新参数、ML-KEM 混合（X25519MLKEM768）
- **协议形式化**：关键算法 KAT 自动对拍扩展（Python/Node/浏览器三端）
- **WebCrypto 兼容层**：把常用条目映射到 SubtleCrypto

### 已破 / 已淘汰算法（**可以做**，但必须打 Warning）

- ✅ **已做：SHA-0**（b261 / 4.9.0，`sha0`，带 `sec.hash.sha0` 警告）
- ✅ **已做：SIKE / Rainbow / GeMSS**（b262 / 4.10.0，`sike-*` / `rainbow-*` / `gemss-*`，带 `sec.weak.*` 警告）

约定：条目名 / info 第一句写「⚠️ 已破解（谁 + 哪年）」，UI 安全提示同步；
KAT 用官方原值、不删不改；照常计入 ALGOS 与 算法清单。

- ~~SIKE（2022 Castryck–Decru）~~ ✅ b262
- ~~Rainbow（2022 Beullens）~~ ✅ b262
- ~~GeMSS（2022 同批淘汰）~~ ✅ b262
- 已有条目里的旧算法（MD5 / SHA-1 / DES / RC4 等）：检查是否都写了警告，缺的补文案
- 可补的「已破 / 退役」候选：RC2、RC5、RC6、SHA-0、MD4（若还没有）、TEA / XTEA、Skipjack 已做等

> 只做「有官方向量、有明确来源」的已破算法；不做「无向量、无来源」的手抄常量。
> BIG FOOT 系等无定论对象不算已破，仍不做。

---

## 四、改动前必读（防破坏清单）

1. **加载顺序（index.html 的 12 个 `<script>`）**：`version.js → Encryption_and_decryption_logic.js → crypto_tables.js → crypto_core.js → crypto_modes.js → bundle-algo.js → CryptoJS/{spake2p,bip39,blake2p}.js → UI/ui_morph.js → bundle-i18n.js → bundle-ui.js`。
   `build/_script_order.json` 是 226 项的完整顺序表（CryptoJS 159 + Multilingual 55 + UI 7 + 其它 5）。
2. **ALGOS 是唯一注册表**：`Encryption_and_decryption_logic.js:1909 var ALGOS = []`，各文件用 `reg(...)` 往里 push。加载完 **ALGOS.length 必须是 645**，id 必须唯一（我用 Node 最小桩冒烟确认：645/645 唯一，与 `算法清单.txt` 的 645 个【id】逐一对应）。
3. **bundle-*.js 是生成物，别手改**：
   - `bundle-algo.js` = 头部注释 + 每个成员 `/* ===== 源文件：<path> ===== */` + 文件原文 + 空行（最后一个成员不带尾部空行）；
   - 成员与顺序取 `build/_bundle_manifest.json` 的 `bundles[].members`（algo 156 / i18n 55 / ui 6）；
   - 改了 `CryptoJS/*.js` 必须重建 bundle（旧工作区是 `node _build_bundle.js && node _sync_html_bundle.js`，**这两个脚本不在本仓库里**，我这次是用同一格式的 Python 重拼，并先验证过「公式重建 == 原 bundle」）。
4. **CryptoJS 有 6 个文件不在任何 bundle 里**：3 个是 keepAlone（`crypto_spake2p.js` / `crypto_bip39.js` / `crypto_blake2p.js`，由 index.html 单独 `<script>` 加载）；
   3 个是孤儿：`crypto_det_sig.js`（RFC 6979，**待接线**）、`crypto_falcon_const.js`、`crypto_falcon_const2.js`（Falcon 常量表已内嵌进 `crypto_falcon_kg.js` 后的残留）。
5. **版本三件套**：`VERSION`（3 行：版本 / b批次 / 日期）→ `version.js`（window.APP_VERSION）；`version.md` 是生成物。
6. **算法清单**：新增/删除条目必须同步 `算法清单.txt`，末尾 `TOTAL|645` 与分类计数要对。
7. **改动后的最小验收**：Node 桩加载 645 条 + id 唯一 + 清单一一对应（可用 `/tmp/lsct_smoke.js` 这套桩）；再做对应条目的 KAT 对拍。

---


## 三、建议开工顺序

1. CryptoJS 通读 71–162（既定流程，说「继续」即可从第 8 批接着）
2. 接线 `crypto_det_sig.js`（东西都写好了，只差 manifest/index/清单）
3. Picnic
4. Grøstl / JH
5. SM4-GCM / SM4-CCM
6. HAVAL / OPAQUE
7. FrodoKEM-AES 三档
8. RSA 盲签名 / Sigma 协议 / Sakai–Kasahara / Cramer–Shoup
9. Threefish-256/1024、Skein-256/1024
10. 之后按 P1 顺序（SQIsign → MuSig2 → MLS → …）

> 版本规则提醒：新增算法条目 = **MINOR**（4.9.0）；只修 bug / 文档 / 路线图 = **PATCH**。
> 改动 CryptoJS 源文件后必须：`cd dist && node _build_bundle.js && node _sync_html_bundle.js`，再跑验收。

> ⚠️ 已破算法「可做但要打 Warning」——见 §二「已破 / 已淘汰算法」。

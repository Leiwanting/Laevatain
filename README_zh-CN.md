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

[English](README.md) | **简体中文** | [日本語](README_ja-JP.md) | [한국어](README_ko-KR.md)

<!-- 顶部 logo 是仓库内相对路径的 SVG（LsCT_logo_clean.svg，纯 path、零字体依赖），不联网；
     徽章来自 shields.io，本质只是返回 SVG 图片的 URL，用 <img> 嵌进 Markdown 即可。
     它们都只用于文档展示，不会被 index.html 加载；运行时依旧零外链、零上传。 -->

## 加密 / 解密工具箱

一个**纯前端、离线可用**的密码学工具箱，单页 HTML 应用，无需后端、无需联网、不上传任何数据。

当前内置 **635 个算法条目**（32 个门类，以 `算法清单.txt` 的 `TOTAL|635` 为准），覆盖编码、哈希、对称加密、非对称、后量子、椭圆曲线与高级代数、门限密码、认证加密、校验和、以及 18 类代码混淆。

- **许可**：**AGPL-3.0-only**（GNU AGPL v3 全文见 `LICENSE`；§13 网络条款覆盖 SaaS 场景；第三方组件保留各自原许可，见 `THIRD_PARTY_NOTICES.md`）
- **商业授权**：当前**未提供**商业双授权；版权持有人后续若开放会单独公告
- **第三方来源**：见 `THIRD_PARTY_NOTICES.md`
- **版本**：`4.8.11 / b257`（2027-01-01，见 VERSION / version.js；版本号遵循 SemVer，不含代号）
- **正式名称**：`Laevatain_sky's Cryptography Toolbox`（十二种语言均不翻译）

> **许可变更**：b202 原创部分由 MIT 改为 GPL-3.0-only；本次再改为 **AGPL-3.0-only**
> （GNU Affero GPL v3），补上 GPLv3 的 SaaS 缺口。GPLv3 的源码提供义务由「分发」触发，
> 把本项目改成托管服务对外提供时并不触发；AGPLv3 的 **§13 Remote Network Interaction**
> 明确要求：修改版经网络对外提供交互时，须据此提供 Corresponding Source。
> 根目录 `LICENSE` 是 FSF 官方 `agpl-3.0.txt` 的逐字全文（34,523 B / sha256 `0d96a4ff…`），
> **不得改动**：末尾「How to Apply」附录里的 `or later version` 只是 FSF 通用模板示例，
> 不构成本项目授权；`-only` 口径与 LICENSE 全文校验方式见 `NOTICE`。
> `CryptoJS/` 下每个 JS 文件头部都带
> `SPDX-License-Identifier: AGPL-3.0-only` 声明，并写明 §13 网络条款。唯一的例外是
> 第三方 vendor `CryptoJS/luaparse.js`（MIT），它**不被重授权**，头部明确标注了这一例外。
> 其余第三方组件（Botan / liboqs / PQClean / arkworks / Google Adiantum 等）
> 仍按各自原许可保留，逐项列在 `THIRD_PARTY_NOTICES.md`。
> **当前仅 AGPL-3.0-only 一种授权，未提供商业例外**；后续若开放商业双授权会另行公告。

---

## 快速开始

直接用浏览器打开 `index.html` 即可，**不需要构建、不需要服务器**。

```
git clone <仓库地址>
cd <仓库目录>
# 双击 index.html，或：
python3 -m http.server 8000   # 然后访问 http://localhost:8000
```

> 若以 `file://` 本地打开，部分浏览器对 WebCrypto 有限制；若遇到「SHA-384 不可用」等提示，
> 用上面的本地服务器方式打开即可。

---

## 主要特性

- **纯前端**：所有运算在浏览器内完成，密钥与明文**不会离开本机**
- **离线可用**：不依赖 CDN、不请求网络（README 徽章只是文档图片，不参与运行）
- **635 个算法 / 32 类**：从古典密码到后量子（ML-KEM / ML-DSA / SPHINCS+ / HQC / sntrup761 / McEliece 全 5 参数集 / FrodoKEM（640/976/1344） / Falcon 验签·签名·密钥生成 / XMSS / LMS / BIKE / age v1 / AEGIS-128L·AEGIS-256 / ZUC-128-EEA3·EIA3 / MARS-128·192·256），另含 18 类代码混淆（C++/Java/Python/JS/HTML/CSS/Lua/Shell/WASM/Rust/PHP/Perl/Tcl/Awk/SQL/Makefile/jq/sed）
- **国密完整**：SM2（签名/加密/密钥协商）、SM3、SM4、SM9（标识密码）、ZUC-128
- **官方向量验证**：核心算法均对照 RFC / NIST / BIP / 3GPP / 官方参考实现验证
- **内置自检**：界面内置自检按钮，可一键检查各算法可用性

---

## 算法覆盖

下表按 `算法清单.txt` 的 32 个门类统计，合计 **635**（与文件末尾 `TOTAL|635` 一致）；
b202 新增 SIPHash-128、TupleHash、ParallelHash 与 Makefile/jq/sed 混淆等条目已计入。

| 门类 | 数量 | 代表 |
|---|---|---|
| 编码 | 29 | Base64/32/58/85/91、Bech32/32m、BIP-39、Punycode、CBOR |
| 古典密码 | 6 | 维吉尼亚、Atbash、仿射、栅栏、Playfair、培根 |
| 单向哈希 | 108 | SHA-2/3、BLAKE2/3、SM3、Streebog、Skein、Tiger、Whirlpool、Argon2、RIPEMD 全族、SipHash、TupleHash、ParallelHash、KT128/256 |
| 对称加密 | 144 | AES/ARIA/Camellia/SM4/Serpent/Twofish、Adiantum、Ascon、ChaCha20、MARS、LEA、HCTR2、FPE |
| 非对称加密 | 40 | RSA-OAEP/PSS、SM2、SM9、IBE、SPAKE2+、SRP-6a、HPKE、NaCl box、age |
| 数字签名 | 9 | ECDSA、DSA、SM2 签名、PASETO v2/v4.public |
| 密钥工具 | 6 | keygen（19 种）、密钥导出、X25519、TLS 1.3 HKDF-Expand-Label、age keygen |
| 校验和 | 10 | CRC-8/16/24/32/32C/64、Adler32、FNV-1a |
| 后量子密码 | 71 | ML-KEM/DSA、SPHINCS+、HQC、sntrup761、McEliece（全 5 参数集）、FrodoKEM、BIKE、MAYO、MQOM |
| 椭圆曲线与高级代数 | 29 | BLS12-381/377、BN254、Ed448/X448、KZG、Verkle、Bulletproofs |
| 分布式与门限密码 | 13 | Shamir 拆分/还原、Feldman VSS、Pedersen DKG、GG18/CGGMP21 九条 Π 证明 |
| 认证加密 | 21 | Ascon-128a、AES-128/192/256-EAX、AEGIS、Deoxys、OCB、XEX 等 |
| 密钥派生 | 3 | MTProto 2.0 / 1.0 KDF、bcrypt-pbkdf |
| 后量子（签名与密钥生成） | 30 | Falcon 验签/签名/密钥生成、XMSS、LMS、SLH-DSA |
| 代码混淆（18 类） | 92 | C++ / Java / Python / JS / HTML / CSS / Lua / Shell / WASM / Rust / PHP / Perl / Tcl / Awk / SQL / Makefile / jq / sed |
| **合计** | **635** | 与 `TOTAL|635` 一致 |

完整清单见 `算法清单.txt`（项目根目录，含实测耗时）。

---

## 验证与质量

本项目对算法实现采取「**没有权威向量就不上线**」的原则：

- 优先使用 **RFC / NIST CAVP / BIP / 3GPP / 官方参考实现**提供的测试向量
- 拿不到官方向量时，编译官方 C 参考实现在沙盒内自产向量（如 McEliece、FrodoKEM、sntrup761、Adiantum）
- 关键算法做**双向**验证：不仅自己往返通过，还与独立实现（Python `gmalg`、`pycryptodome`、
  Botan、Google Adiantum 等）交叉比对字节一致性

测试脚本位于仓库中的 `t_*.js`，可用 Node 直接运行；`testvectors/` 存放已固化的官方向量。
`CryptoJS/` 下的算法脚本按 `index.html` 的加载顺序合并为 `bundle-*.js`，
`testscript/t_bundle.js` 会校验 bundle 与源文件逐字节一致。

---

## ⚠️ 安全免责声明

**本项目定位是密码学学习与工程验证工具，不是面向生产环境的安全产品。**

1. 部分算法**已被认为不安全**（DES、RC4、MD5、SHA-1、CAST5、RC2、Tiger 等），
   仅为兼容历史数据 / 教学对照而保留，界面内已标注安全提示，**请勿用于新系统**。
2. 未经专业安全审计。
3. 随机数依赖浏览器 `crypto.getRandomValues`；涉及高敏感场景请使用专业密码库。
4. 后量子算法中，部分参数集仍在标准化进程中，实现以官方参考版本为准。
5. **合规性风险须自行评估**；本程序按 AGPL-3.0 第 15–17 条「**不提供任何担保**」提供，
   作者不对任何损失负责（全文见 `LICENSE`）。

---

## 🛡 威胁模型（侧信道）

本项目**不提供侧信道防护**。本节如实说明哪些风险已缓解、哪些无法规避，
避免把「能正确加解密」误当成「抗攻击」。

### 已缓解（算法层）

| 位置 | 原风险 | 处理 |
|---|---|---|
| Blowfish π 常量 | 运行时用 BigInt 展开 π，若展开精度不足会静默产生**非标准常量**——能加解密、与自身往返全绿，却与别的实现不互通 | 改为硬编码标准的 8336 位十六进制展开，启动时校验 4 个锚点值 + P / S / 整表三个 FNV-1a 校验和 |
| 模幂 `modPow` | 经典「平方-乘」**仅在指数位为 1 时做乘法**，分支与私钥位相关，可被高精度计时区分 | 改为 **Montgomery ladder**，每步恒定做两次乘法 + 一次常量时间选择（`x1 ^ (m & (x1 ^ x2))`），消除分支泄漏 |
| IDEA `ideaMul` | `a === 0` 与 `x < 0` 的分支随输入数据变化 | 全部改为掩码运算（`v & -(cond)`），执行路径与输入无关 |

### 无法规避（JS 运行时层）

以下问题**不是实现缺陷，而是 JavaScript 语言的固有限制**，任何纯 JS 密码库都面临同样处境：

1. **BigInt 运算不是常量时间**。即使算法层做到无分支，引擎底层的乘法、取模耗时仍随操作数大小变化，且不受代码控制。
2. **S 盒查表的缓存侧信道无法防御**。JS 无法控制数组内存布局，也没有 `prefetch` 之类的手段，查表命中/缺失的时间差可被 Flush+Reload 类攻击利用。
3. **JIT 编译与 GC 引入的噪声不可控**，同一段代码多次运行的耗时分布本身不稳定。
4. **椭圆曲线标量乘仍是变时的**。目前各处仍用「倍点+条件加点」的朴素实现
   （涉及 SM2 / SM9 / BLS12-377 / BN254 / Ed25519 / X448 等），**尚未**改为 Montgomery ladder。
   改造需要对每种曲线做条件交换与无穷远点处理，风险较高，故单独排期；在此之前这些曲线运算的耗时与私钥位相关。

因此，即便算法层已消除分支泄漏，也**不能宣称抗时序攻击**。

### 结论

- ✅ 适用于：学习、教学、工程验证、离线数据处理、与其他实现的互操作性测试。
- ❌ 不适用于：攻击者**能在同一台设备上运行高精度计时代码**的场景（例如恶意脚本配合 `SharedArrayBuffer` 计时器），以及任何需要抗物理/侧信道攻击的生产环境。

> 需要真正抗侧信道的场景，请使用经过审计的原生密码库（如 libsodium、OpenSSL 的常量时间实现），
> 而非浏览器 JavaScript。

---

## 第三方来源与许可

实现过程参考了 Botan、Google Adiantum、Ascon 官方参考、BLAKE2 官方参考、liboqs、PQClean、
arkworks-rs、RHash、gmalg、TES、ocb3 等项目的**常量表与官方测试向量**，
以及 RFC / NIST / IEEE / BIP / 3GPP 的规范性数值。

详见 `THIRD_PARTY_NOTICES.md`，其中逐项列明原始许可证与兼容性。
本项目原创部分改用 AGPL-3.0-only 后，第三方组件**仍按各自原许可保留**；
MIT / BSD / CC0 等宽松许可组件可并入 AGPL-3.0-only 作品，不构成重授权。
`CryptoJS/luaparse.js` 是随包分发的第三方 MIT vendor，头部有明确的许可例外声明。
版权归属、`-only` 口径说明、字标字体归属与 `LICENSE` 全文校验命令见 `NOTICE`。

需要说明的是：算法参数（S 盒、曲线参数、NIST 常量等）属于各标准组织公布的**规范性数值**，
为事实性数据，不受版权约束。

---

## 关于 README 徽章

顶部字标 `LsCT_logo_clean.svg` 是**仓库内的相对路径引用**（Inter Display Bold 字形转曲、
纯 path、零字体依赖），不联网；下面那排彩色胶囊是 [shields.io](https://shields.io) 的
**静态徽章**：一个带查询参数的 URL 返回一个 SVG 图片，Markdown 里用 `![说明](URL)` 或
HTML `<img src="URL">` 嵌进去即可，GitHub / GitLab 渲染 README 时会显示。例如：

```
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
```

内容较长、需要「左灰右彩」双段时，用 `static/v1` 的 query 参数写法
（例如 `LICENSE | LGPL-3.0`、`CODE SIZE | 5.3 MiB` 这类），顶部三个新徽章即采用此式：

```
![Post-Quantum](https://img.shields.io/static/v1?label=Post-Quantum&message=ML-KEM%20%2F%20ML-DSA%20%2F%20SPHINCS%2B&color=7b3fa1&labelColor=555&style=for-the-badge)
![Vectors](https://img.shields.io/static/v1?label=Vectors&message=RFC%20%2F%20NIST%20%2F%203GPP&color=0b7a52&labelColor=555&style=for-the-badge)
![i18n](https://img.shields.io/static/v1?label=i18n&message=12%20Languages&color=e07b39&labelColor=555&style=for-the-badge)
```

- `badge/左文字-右文字-颜色` 决定胶囊内容与底色；`--` 表示文字里的连字符
- `static/v1` 是 `label` + `message` + `color` + `labelColor` 分开传，长文字不用跟连字符转义较劲；
  空格写 `%20`、`/` 写 `%2F`、`+` 写 `%2B`
- `logo=html5` / `logo=javascript` / `logo=css3` 取自 Simple Icons；`logoColor` 控制图标颜色
- `style=for-the-badge` 是大号圆角胶囊；还有 `flat` / `flat-square` / `plastic`
- 想完全离线：把返回的 SVG 存成 `badge-html5.svg`，改成 `![HTML5](badge-html5.svg)` 相对路径即可
- 顶部字标同理，直接引用仓库内 `LsCT_logo_clean.svg`，本身就是离线矢量文件

这些徽章**只存在于 README**，不会被 `index.html` 加载，不影响「零 CDN / 零上传」的运行时承诺。

**i18n 覆盖口径**（`12 Languages` 的真实含义，避免把缺译当已译）：

| 内容 | 覆盖 |
|---|---|
| 界面外壳（260 个键：按钮 / 标签 / 报错 / 导航） | 十二门语言全译：中简 / 中繁 / 英 / 日 / 韩 / 法 / 德 / 俄 / 西 / 葡(BR) / 意 / 印尼 |
| 三段 `<details>` 长说明、字体署名、免责声明 | 中 / 英 / 西 / 葡 / 意 / 印尼**六语**；日 / 韩 / 法 / 德 / 俄缺译回退英文 |
| 578 条算法说明（`Multilingual/i18n_algo*.js` 增量表） | 仍为 8 列；es / pt-BR / it / id 越界时由 `I18N.algoInfo` 回退英文 |
| README 文档 | `README.md`（英语，默认）/ `README_zh-CN.md` / `README_ja-JP.md` / `README_ko-KR.md` **四语**；徽章下方分割线后行内互链切换 |
| README 文档 | `README.md`（英语，默认）/ `README_zh-CN.md` / `README_ja-JP.md` / `README_ko-KR.md` **四语**；徽章下方分割线后行内互链切换 |
| README 文档 | `README.md`（英语，默认）/ `README_zh-CN.md` / `README_ja-JP.md` / `README_ko-KR.md` **四语**；徽章下方分割线后行内互链切换 |

长文与算法说明都**不做机翻**：半通不通的译文比英文回退更误导人。缺译回退链为
「当前语言 → 英文 → 中文」，绝不渲染 undefined 或空串。算法名、模式缩写与产品全称
十二门同串，不与官方文档脱节。`ar` / `he` 等 RTL 语言需要同时改 `dir` 与布局，另算一轮。

---

## 目录结构

```
index.html                     主界面
style.css                      样式
Encryption_and_decryption_logic.js   主逻辑与算法注册表
crypto_*.js                    各门类算法实现（按 index.html 中的顺序加载）
b377_*.js                      BLS12-377 配对与哈希到曲线
bls_const.js / pqc_*.js        配对常量与后量子核心
CryptoJS/                      核心算法脚本（每个文件头部有 AGPL-3.0-only 与 §13 声明）
bundle-*.js                    由上述脚本按加载顺序合并而成
version.js / VERSION           版本单一真源
算法清单.txt                   635 条完整清单（TOTAL|635）
LICENSE                        GNU AGPL v3.0 全文（FSF 官方 .txt 逐字，34,523 B）
THIRD_PARTY_NOTICES.md         第三方来源与许可声明
NOTICE                         版权归属 / -only 口径 / LICENSE 校验
testvectors/                   固化的官方向量
t_*.js                         测试脚本（Node 运行）
README.md / README_zh-CN.md / README_ja-JP.md / README_ko-KR.md   四语文档（顶部行内互链切换）
```

---

## 致谢

- 各标准组织（IETF、NIST、IEEE、3GPP、BIP）公开的规范与测试向量
- 上述开源密码学库的作者们
- 开发过程由 Laevatian 主导，AI 协作完成实现与验证

Copyright (C) 2026 Laevatain_sky (Laevatian) · 原创部分以 **AGPL-3.0-only** 授权，全文见 `LICENSE`。

## 反混淆参数（可选，一般不用填）

> Lua 混淆每次生成都会**随机更换辅助变量名**（引擎本身仍保持确定性，便于验收复现）；
> 填 `seed=123` 可复现上一次的文件。`names=_ovoy` 只改**第一个**辅助名，
> 要改指定的请用 `names=_z7nb:_ovoy`，全部改请用 `prefix=Foo`。

混淆产物点「解密」即自动还原；只有产物被截断、解码器被删或想强制指定时才需要参数框：

- `xor=.. xorq=.. xorstep=31 xorpad=2 xoroff=..`（XOR 字符串池）
- `iv=165 a=37 b=71`（Chain / Affine）、`layers=3 perm=1,4,3,2,5`（Onion / VM）
- `order=0,5,4,1,2,3 start=2 keep=1`（控制流 / FSM）
- `names=_jjh7:myA` / `names=myA,myB` / `prefix=Foo`（自定义变量名）
- `report=1 lang=lua`（附还原报告与注释符）

运行期层只能还原成「压缩 / 重命名后的等价源码」，不是原始输入文件；标识符映射、注释、空白、原块结构不随产物保存。仅处理 LsCT 自家产物，不执行产物代码，纯 JS 零联网。

## 自定义变量名（混淆与反混淆通用）

LsCT 的源码混淆会随机生成 `_k64a` / `_z7nb` / `_jjh7` 这类内部短名。
在**参数框**填入下列参数，可以把它们换成自定义字符；不填则产物与原来逐字节一致。

- `names=_z7nb:myCheck,_k64a:myQ` —— 精确映射 `old:new`
- `names=LaevatainAwA,Laevatain_sky` —— 按产物里辅助名出现顺序依次命名
- `prefix=Laevatain` —— 全部改成 `Laevatain_1`, `Laevatain_2`, …
- `rename=myA,myB` —— 反混淆侧别名，把还原结果里的乱码局部名改掉（配合 `report=1` 可在报告行看到 `old→new`）

对**混淆条目**：生成产物时直接换成自定义名；对**反混淆条目**（`deobf`）：还原
结果里的名字批量改成自定义名。两侧共用同一套词法安全替换：字符串字面量与注释
内的同名文本原样保留，载荷字节不动；只改代码区的 LsCT 随机短名，`_Ls*` 固定
解码器骨架与 `_G`/`_VERSION`/`_ENV` 受保护，改完反混淆仍能正常还原。
新名必须是合法 Lua 标识符、非关键字、不与产物里已有标识符冲突、彼此不重复，
不合格的会跳过。纯 JS、零联网、零 TS/WASM/CDN，不执行产物代码。

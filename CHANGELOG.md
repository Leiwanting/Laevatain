# b233–b252 增量索引（与根 CHANGELOG 一致）

> 根 `CHANGELOG.md` 此前停在 b232，本批补齐索引；完整历史条目与 b253–b258 条目见本文件。

| 批次 | 版本 | 主题 |
|---|---|---|
| b233 | 4.6.1 | Worker 回退路径 `.then` 崩溃修复、超时 30s |
| b234 | 4.6.2 | Worker 双向零拷贝、ready/ack 握手、错误码与索引 |
| b235 | 4.6.3 | 全包长注释清理（首轮） |
| b236 | 4.7.0 | CME sk/pk 分流、SHAKE 双字、注释清理收口（14 项优化） |
| b237 | 4.7.1 | CME 消元内层提速、full/pk 进 Worker、paramOptional |
| b238 | 4.7.2 | Argon2 三条允许切换口令派生方式 |
| b239 | 4.7.3 | Worker 12 项能力（取消/dec/批量/元信息/资源护栏/预热等） |
| b240 | 4.7.4 | importScripts 失败门控、控制平面不带 id |
| b241 | 4.7.5 | 预热扩到 44 项（CME 五档 / Verkle 等） |
| b242 | 4.7.6 | 预热抢跑、排序副本、进度污染、内存口径修复 |
| b243 | 4.7.7 | 预热关闭语义、CME 短路、分片取消、批量回包 transfer |
| b244 | 4.7.8 | 批量回包零拷贝 + 异步算法项空结果修复 |
| b245 | 4.7.9 | 批量入参 transfer（双向全零拷贝） |
| b246 | 4.8.0 | 批量并发子 Worker、取消检查点 |
| b247 | 4.8.1 | 取消错误归类、单一进度钩、timer 去重 |
| b248 | 4.8.2 | 预算语义、单任务取消、256×256 消元 |
| b249 | 4.8.3 | 预热消元换 u32 M4RI |
| b250 | 4.8.4 | 生成耗时显示（ms/s 可切）、CME 重试诊断 |
| b251 | 4.8.5 | CME 消元选主元简化（1.27x，差分裁判） |
| b252 | 4.8.6 | Worker 审查 15 项 + 安全随机数 P0（统一 CSPRNG） |
| b253 | 4.8.7 | 深度自查、SPDX 头复原、注释分层与交付物规范 |
| b254 | 4.8.8 | 口令派生方式在全部有密钥框条目上可切换 |
| b255 | 4.8.9 | BIP-39 NFKD/口令空格修复 + BLS12-377 深度优化 |
| b256 | 4.8.10 | CryptoJS 逐文件人工复核：6 组真 bug |
| b257 | 4.8.11 | CryptoJS 全目录输入语义收口、清理尾巴与半成品交付补全 |
| b258 | 4.8.12 | CryptoJS 通读前 50 文件：静默降级与非法参数收口 |
| b259 | 4.8.13 | CryptoJS 通读第 6–7 批（51–70）：输入契约与边界收口 |
| b260 | 4.8.14 | Auto Deno Lint 16 项清零（重复键 / 死代码 / 自赋值等） |
| b261 | 4.9.0 | 已破解算法 SHA-0 + crypto_worker.js 性能优化（UTF-8 / 进度节流 / 预热时间片） |
| b262 | 4.10.0 | CryptoJS 通读第 8 批（71–80）修复 + 新增已破解 SIKE / Rainbow / GeMSS（打 Warning） |

---

# b262 · CryptoJS 通读第 8 批（71–80）修复 + SIKE / Rainbow / GeMSS（2027-01-02，636 → 645）

类别 **MINOR**（`4.10.0`，批次 `b262`）：修掉第 8 批（文件 71–80）通读确认的 bug，并按
「已破解也可以做，但必须打 Warning」口径新增 **SIKE / Rainbow / GeMSS** 三个条目组（9 条，均打 Warning）。

## 修复 · Lua 混淆器（79 crypto_luaobf.js / 80 crypto_luaobf_adv.js）

- **OBF 引擎注册不再捕获旧函数**：`registerEngine('lua', { obfuscate: API.obfuscate, … })` 在 adv 覆盖
  `O.obfuscate` 之前就把旧引用存了下来，UI 里选 xor / mba / flatten / fsm / scope / armor / ultra 全报
  「未知混淆档位」。改为动态转发 `function (b,v,l,sd) { return API.obfuscate(b,v,l,sd); }`。
- **`local x` 无初值不再产出语法错误**：flatten / fsm / ultra 提升时 `stripLocal` 会把 `local x` 剥成裸 `x`，
  已改写为 `x = nil`（多变量同理补 `nil, …`）。
- **标识符重命名收口**：core 与 scope 两条 rename 路径都补上
  —— 块作用域覆盖检查（`do local n=… end` 之后的同名全局不再被改）；
  —— 表构造器键 `{x = …}` 不再被改名（花括号深度内 `name =` 一律跳过）；
  —— 多行 `local x =
 x` 也纳入检查（原先只看同一行）。
- **scope 重命名的 `for` 变量作用域**：`annotate()` 原先只在 `do` 开块，`for` 变量落入外层块导致循环后的同名全局被改；
  改为在 `for` 开块并让 `do` 不再重复开块。
- **`dotFieldSafe` 跨行识别**：`function t\n.m()` 的字段名不再被加密成下标（否则产出 `function t[...]()` 语法错误）。
- `lsctVersion()` 兜底常量由过期的 `Version4.8.7 b253` 改为 `Version LsCT (build unknown)`（与 obf_common 一致）。

## 修复 · 其它第 8 批条目

- **77 crypto_lms.js**：LM-OTS 私钥/链函数补 `n` 参数截断（N24 类型 5–8 / LMS 9–12 原按 32 字节跑链，不符 RFC 8554）；
  `lms-sign` 死代码 `otsT`/`otsT2` 清理并补 `LMS[.] / OTS[.]` 存在性校验；删 `params()` 空操作。
- **74 crypto_kzg.js**：`kzgG1FromBytes` / `kzgG2FromBytes` 补 on-curve 校验（G2 用 BN_B2 扭曲式）与坐标范围检查；
  全零 G2 编码解析为 null，`kzg-pairing` 对零元直接报错。
- **71 crypto_kdf_addr.js / 72 crypto_kdf_nist3.js**：hex 解析改严格（仅允许空白分隔，其它字符报错）；
  `parseInt` 吞尾随垃圾改 `lsctStrictInt`（bcrypt cost、SSS t/n、SP800-56A/56C、TLS PRF、X9.42 输出长度）。
- **76 crypto_lion_chacha.js**：本地 `hexB` 改严格；`lionSplitKey` 校验 2~40 字节偶数长度；`chacha-rng` 长度用 `lsctStrictInt`。

## 新增 · 已破解算法（打 Warning）

- **SIKE 缩比 SIDH KEM**（`sike-keygen / sike-encaps / sike-decaps`）：p = 2^33·3^19 − 1（64 位），
  E0: y² = x³ − 11x + 14，Fp² 上 2^33 / 3^19 同源链 + Vélu 公式；pk/ct 96 字节（覆盖 `sike` 前缀安全提示）。
- **Rainbow-I-Classic 官方参数**（`rainbow-keygen / rainbow-sign / rainbow-verify`）：GF(16)，v1=36，o1=32，o2=32
  （n=100，m=64），签名 66 字节（50 z + 16 salt），中心映射 64×5050 系数；签名/验签以 32 字节 sk_seed 为句柄。
- **GeMSS 缩比 HFEv-**（`gemss-keygen / gemss-sign / gemss-verify`）：GF(2^16)，n=16，v=2，Δ=2，m=14，N=18，
  公钥 301 字节，签名 11 字节（salt 8 + z 3）。教学缩比参数，非官方 GeMSS128（n=174, D=513）。
- 安全警告：`crypto_modes.js` `WEAK_ALGO_RULES` 增 `sike / rainbow / gemss` 三条；
  `Multilingual/i18n_sec.js` 补 `sec.weak.sike / sec.weak.rainbow / sec.weak.gemss` 8 语言文案。
- 三个新文件的 info 第一句均为「⚠ 已破解：…」。

## 验收

- `bundle-algo.js` 按 manifest 159 成员重建（2,430,206 → 2,470,790 B）；`bundle-i18n.js` 55 成员重建（1,690,618 → 1,694,362 B）。
- Node 最小桩：ALGOS 645，id 645/645 唯一，与 `算法清单.txt` 645 条一一对应（下节如实说明复跑情况）。
- 新算法自检：Rainbow 签名→验签 & 篡改拒绝；GeMSS 签名→验签 & 篡改拒绝；SIKE 封装→解封装 ss 一致、篡改 ct 报点不在曲线上。
- Lua 混淆回归（lua5.3 实跑）：`local x` 无初值、`do local` 后全局、表键、多行 `local x = x`、`for` 变量、跨行 `function t\n.m()` 全部修复且各档可编译。

## 如实说明

- SIKE 与 GeMSS 为**教学缩比参数**（SIKE p=2^33·3^19−1 64 位；GeMSS GF(2^16)）；Rainbow 使用 Round-3 I-Classic 官方参数（GF(16)，v1/o1/o2=36/32/32）。
- 没有官方 KAT 对拍（SIKE/GeMSS 参数非官方；Rainbow 未拿到官方 KAT 文件），只做了实现内往返与篡改拒绝自检。
- `version.md`（由仓库外的 `dist/_genver.js` 生成）未重生成，仍停在 b259。

---

# b261 · 已破解算法 SHA-0 + crypto_worker.js 优化（2027-01-02，635 → 636）

类别 **MINOR**（`4.9.0`，批次 `b261`）：按「已破解也可以做，但必须打 Warning」口径新增 **SHA-0**；
并集中优化 `crypto_worker.js`（UTF-8 编解码、进度节流、预热时间片等）。重建 `bundle-i18n.js`，`bundle-algo.js` 未动（CryptoJS 源未改）。

## 新增 · SHA-0（已破解，打 Warning）

- `crypto_core.js` 新增 `sha0Digest` 纯 JS 实现：FIPS 180（1993）最初的 SHA，与 SHA-1 只差
  消息扩展里省掉的循环左移 1 位。
- `oneway` 注册 `sha0`，名称「SHA-0（已破解）」；info 写明 1996 年 NIST 撤回、
  1998 年 Chabaud–Joux 碰撞攻击（2^61，后改进到 2^40 量级）。
- 安全警告：`crypto_modes.js` 的 `WEAK_HASH_RULES` 增加 `sec.hash.sha0`；`Multilingual/i18n_sec.js`
  + `i18n_algo_hash.js` 补 8 语言文案。
- `WW_STATELESS` 白名单补 `sha0`（可走 Worker）。
- 官方向量 3/3：`""` → `f96cea198ad1dd5617ac084a3d92c6107708c0ef`、
  `abc` → `0164b8a914cd2a5e74c4f7ff082c4d97f1edf880`、
  `message digest` → `c1b0f222d150ebb9aa36a40cafdc8bcbed830b14`（FreeBSD libmd sha0.ref）。

## crypto_worker.js 优化

- **UTF-8 编解码重写**：`wwUtf8` 预分配 `Uint8Array(n*3)`（不再 push 数组）；
  `wwUtf8Decode` 用 `Uint16Array` 收集再按 4096 分块 `String.fromCharCode.apply`
  （不再逐字符 `+=`）。440KB 中文+emoji 实测：encode 451→70ms，decode 2070→95ms；
  208 个随机样本与旧实现逐字节一致。
- **TextEncoder / TextDecoder 实例缓存**（`WW_TE` / `WW_TD`），不再每次 new。
- **进度节流**：`__LSCT_PROGRESS` 同任务 30ms 内只发一条（首条/末条必发），
  避免 McEliece 逐块回调把 postMessage 和主线程 DOM 更新塞满。
- **预热时间片**：`wwWarmRun` 的 step 由「每处理一项就 setTimeout(0)」改为
  循环跑满 ~12ms 才让出事件循环（省掉浏览器 4ms 钳制）。本地 warm 460→389ms。
- 输入 bytes 已是 `Uint8Array` 时直接用视图（少一次拷贝）；McEliece 内存表 hoist 为 `WW_MCE_KB`。

## 验收

- Node 最小桩加载全量脚本：ALGOS 636，id 636/636 唯一，`算法清单.txt` 636 条一一对应；sha0 3/3 向量通过。
- Deno lint：0（本地复跑）。
- `bundle-i18n.js` 按 `build/_bundle_manifest.json` 55 个成员重拼（1,686,693 → 1,690,618 B）；`bundle-algo.js` 未动。
- `VERSION` → 4.9.0 / b261；`version.js` 同步。

---

# b260 · Auto Deno Lint 16 项清零：重复键、死代码与声明修正（2027-01-02，635 → 635）

类别 **PATCH**（`4.8.14`，批次 `b260`）：把 issue #4「Auto Deno Lint: 16 JS issues found」列出的 16 项全部修掉，
并按 `build/_bundle_manifest.json` 重建 `bundle-algo.js`。无算法条目增删、无官方向量口径变化、无输出字节变化。

## 修复明细

- **no-dupe-keys（6）**：`CryptoJS/crypto_mayo_params.js` 的 `API` 里 `decode` 写了两遍（删后一个）；
  `CryptoJS/crypto_ntru.js` 返回对象里 `RMBYTES` 写了两遍（删后一个）；
  `Encryption_and_decryption_logic.js` 的 `els` 里 `btnDownload` 写了两遍（删后一个）；
  `crypto_core.js` 的 `ff1` `reg({...})` 里 `param: true` 写了两遍（删后一个）。
- **no-self-assign（2）**：`CryptoJS/crypto_jose.js` 的 `modPow` 里 `exp = exp;` 删掉。
- **no-func-assign（2）**：`CryptoJS/crypto_obf_names.js` 的 `shTransform` 原先是函数声明后又被重新赋值，
  改成 `var shTransform = function (...) {...};`（行为不变）。
- **no-fallthrough（2）**：`CryptoJS/luaparse.js` 的 `case 38/124` 分支加 `// falls through` 注释。
- **no-unreachable（3）**：`crypto_core.js` 的 `return out;return out;` 删掉重复的一次；
  `crypto_tables.js` 两处 `return` 之后的死变量（`sboxes` / `inv_boxes`）删掉。
- **adjacent-overload-signatures（1）**：`crypto_core.js` 里 `ariaRoundKeys`（及 `ARIA_ROT`）定义了两遍，
  删掉前面重复的那份（两份内容相同）。

## 验收

- 同一条 lint 命令（`find . -name "*.js" -print0 | xargs -0 deno lint --json`）：
  修复前 **16** 项 → 修复后 **0** 项（deno 2.9.10 本地复跑确认）。
- `bundle-algo.js` 按 manifest 的 156 个成员重新拼接（2,430,230 → 2,430,206 字节），bundle 里的 5 条同类问题一并消失。

## 如实说明

- 仓库里没有 `dist/` 的生成器（`_build_bundle.js` / `_sync_html_bundle.js` / `_ver.js`），
  所以本次只重建了 `bundle-algo.js`、更新了 `VERSION` 与 `version.js`；
  `version.md` 与 LFS 交付 zip 没有重生成。
- 只做了静态 lint 修复，没有跑 `dist/testscript` 下的运行期回归。

---

# b259 · CryptoJS 通读第 6–7 批（51–70）：输入契约与边界收口（2027-01-02，635 → 635）

类别 **PATCH**（`4.8.13`，批次 `b259`）：把逐文件人工通读清单 51–70 时读出的确认 bug 与清理项统一修掉，重建 bundle / index.html / 版本衍生文件 / 交付双包。无算法条目增删、无官方向量口径变化、无输出字节变化。

## 新增两个底座（`crypto_core.js`）

- `lsctStrictInt(v, name, min, max)`：十进制整数严格解析，禁止 `parseInt` 吞尾随垃圾、非法值静默回落默认值；留空走默认值是明确契约。
- `lsctZkParams(pr, def, label)`：ZK 证明 JSON 的 params 严格校验（整数、范围），从入口挡住篡改 JSON 造成的巨大 BigInt 移位。

## 输入语义修复

1. **KDF/参数类静默回落**（69 `kdf2` / 70 `kdf5` / 68 `kasumi_mode`）：PBKDF1 迭代、KDF1/2 输出长度、bcrypt-pbkdf 轮数与长度、RSA-KEM 封装/解封装输出长度、f8/f9 的 COUNT/BEARER/FRESH/DIRECTION/比特长度全部改为严格解析 + 明确报错；`parseTriple` 不再让 `'72A4F20Fzz'` 变合法值、非法长度不再静默归 0。
2. **GG18/CGGMP21 四份证明 JSON 的 params**（52/53/54/56）：dec 端原先直接用 `o.params` 做 `1n << BigInt(l+eps)` 等，篡改可造成巨大移位卡死；现统一过 `lsctZkParams`，并补 ε 与 ℓ+ε 关系校验。54 的 `logParseObj` 不再静默回落默认参数。
3. **55 `modVerify`**：轮数来自可篡改的 `responses` 长度，补齐下限 8 / 上限 256 守卫，截短 responses 不能再静默降低统计安全参数还显示「证明有效」。
4. **63 `hqc` dec / `kemDecaps`**：密文长度按参数集精确校验（含 16 字节 salt），短密文不再越界读补 0 后返回伪共享密钥。
5. **64 `ibe` `g2FromBytes`**：补 `g2IsOn`（twist 曲线方程，`BN_B2`）校验，与 `g1FromBytes` 的 `bnG1IsOn` 对齐；Ppub 与 U 的非法 G2 点明确报错。
6. **65 `jose` 四处 reg**：新增 `joseKeyArg`，JWK 的 JSON 文本可 trim，HMAC 共享密钥 / PBES2 口令逐字节保留（含前后空格）；`unwrapKey` 的 PBES2 分支补 `m2` 判空，非法变体不再抛 TypeError。
7. **51 `gg18_elog`**：`fmtOk` 不再用 `!!` 判 BigInt 标量（合法 0n 响应曾被误判缺分量）；dec 的曲线名不匹配不再静默退回 k1。
8. **57 `gg20_net`**：`aff` 收集回调里 4 处 `abort(tag, id, ...)` 的 `id` 不在作用域（严格模式下 ReferenceError），改用 `m.from`，恢复 identifiable abort 的 phase+party 结构化错误。

## 随机源统一（b252 收尾）

62 `hpkeRand`、63 `hqcReg` 的 gen/enc（3 处）、64 `frRand`、53 `facRandPm`、56 `ggRandBits` 全部接入 `lsctRandomBytes`；65 `jose` 的 `rnd()` 优先走统一入口并保留原 WebCrypto / Node 回退。

## 清理项

- 61 `hctr2`：删除从未被调用的宽松 Hex 死入口（会静默删除非法字符）。
- 65 `jose`：删除 RSA1_5 加密的逗号运算符重复模幂、`jwkToKey` 里 `rsaPubOf(jwk) && jwk.d` 恒真冗余、`buildAad` 的 `unprotected` 死参数。
- 63 `hqc`：`sampleVect2` 的 `set1(..., true)` 多余实参；70 `kdf5` 的十六进制内联 IIFE 换成 `hexToBig(bytesToHex(...))`；69 `kdf2` 的 `c !== 0` 无效循环保护。
- 52/56：`elgToObj` / `gg18ToObj` 已带 params，删掉冗余覆盖（56 的 `rho` BigInt 改在 ToObj 内转字符串，避免 JSON.stringify 报错）；56 未用 `GG18ZK_HAS_BIGINT`、55 `genBlumPrime` 的 `(c&3n)!==3n` 死条件、64 未用 `INF1` 一并清理。
- 57 `collect`：删除按 sid 过滤后不可能触发的 `x.sid !== sid` 死检查；`addIceCandidate` 的 `.catch(function(){})` 改为打印告警，不再静默吞错。

## 验收

- `t_b257.js` 52/52、`t_b258.js` 73/73 全绿（无回归）。
- 新增 `t_b259.js` **88/88**：两个底座、两批静态断言、篡改 params / 非法参数动态抛错、合法输入不误伤（TS 35.203 f8 官方向量前 99 字节、KDF1/2 与 node crypto 交叉核验、G2 往返、RSA-KEM 长度），以及 JOSE 口令空格与 PBES2 错误语义。
- 现成回归脚本复跑：`t_jose.js`（RFC 7520，30/0）、`t_ibe.js`（25/0）、`t_kasumi_mode.js`（TS 35.203 全组）、`t_gg20net.js`（48/0）、`t_gg18_zk.js`（34/0）、`t_gg18_encelg.js`（91/0）、`t_gg18_log.js`（29/0）、`t_gg18_modelog.js`（90/0）、`t_hqc_reg.js`（三档往返，3/0）。
- `t_gg18_fac.js` 118/1：唯一失败是脚本自身「反向验证锚点 E4-挑战恒真」未命中（源码早于 b259 已加 sid 参数，测试锚点未同步），b258 状态同样如此，非本批回归。
- 复核并回退一项误判：52 `elgVerify` 的 `N2` 实际被 `rhs5` 使用，不作为未用变量删除（`t_gg18_encelg.js` 91/0 已验证）。
- ALGOS 635 条、脚本顺序 226 项、加载错误 0；`index.html` 12 个 `<script>`，`bundle-algo.js` 156 个源文件 / 2373 KB 已重建。

## 如实说明

- 本批修的是**通读清单 51–70** 读出的确认 bug；清单 71–162 共 92 个文件仍未逐文件人工通读，不能宣称「CryptoJS 全部 bug 已找完」。
- 记录为候选、需 KAT 确认的项未动：59 `hashBytes` 对填充块也 `addSum()`、60 `parseKey` 未自查偶数位、65 `b64uDec` 在 Node 路径静默吞非法 base64、63 `gfInv(0)` 返回 1、64 `hashGT` 的 ctr 8 位回绕，以及此前留的 falcon l2bound 不一致 / `reg` 降级包装。

---

# b258 · CryptoJS 通读前 50 文件：静默降级与非法参数收口（2027-01-01，635 → 635）

类别 **PATCH**（`4.8.12`，批次 `b258`）：把逐文件人工通读前 50 个源文件时读出的确认 bug 与清理项统一修掉，并重建 bundle / index.html / 版本衍生文件 / 交付双包。无算法条目增删、无官方向量口径变化、无输出字节变化。

## 六组输入语义修复（14 个文件 / 19 处）

1. **E 组 · 流密码 dec 静默 base64 降级（7 处）**：`crypto_chacha_reduced.js` / `crypto_zuc256.js` / `crypto_rabbit.js` / `crypto_chacha_b203.js`×2 / `crypto_snow3g.js` / `crypto_zuc.js` 的 dec 都写着 `try{bytesIn}catch{base64ToBytes}`，Hex 下非法输入被宽松 `hexToBytes` 吞掉字符、奇数位静默补 0，照样返回「成功」。现统一改走 `strictBytesIn(b, fmt)`：偶数位纯十六进制校验 + 解析失败明确报错，不再降级。
2. **F 组 · Base45 逐字符校验**：`crypto_outfmt.js` 的 `inBase45` 原来只校验组合值 `v` 的范围，非法字符（`indexOf` = -1）可被其他位抵消后静默接受。现逐字符查 `B45.indexOf`，与同文件 `inZ85` 对齐。
3. **G 组 · ZUC 参数非法静默归 0**：`zucModeParse` 的 `parseInt(...,16)` 遇非法值产生 NaN，经 `>>>0` / `&0x1f` / `&1` 静默归 0，用户填错参数拿到「另一份正确结果」。现统一走 `hx()` 严格十六进制解析并检查范围（COUNT 32 位 / BEARER 5 位 / DIRECTION 1 位 / LENGTH 有限非负），越界明确报错。
4. **H 组 · Ed25519 ctx / 签名 Hex**：`ed25519SplitParam` 的 ctx 与验签签名走全局宽松 `hexToBytes`，非法字符被吞。现两处均走 `strictBytesIn`。
5. **I 组 · FF3 radix / tweak 静默默认值**：`crypto_fpe.js` 的 `parseInt(parts[0],10) || 10` 让非法 radix 静默回落到 10；短 tweak 被右侧补 0 后照常出结果。现 radix 严格十进制整数 + 2..65536 范围检查，tweak 严格 Hex 且长度不足一律报错。
6. **J 组 · Falcon 私有 h2b**：`crypto_falcon_kg.js` / `crypto_falcon_kg2.js` 自带的 `h2b` 用 `parseInt(h.substr(i*2,2),16)`，不校验 Hex、奇数位用 `h.length>>1` 静默截掉末位、非法字符变 NaN 后写入 Uint8Array 成 0。现统一走 `strictBytesIn`。

新增底座函数 `strictBytesIn(str, fmt, label)`（`crypto_core.js`，先于所有 CryptoJS 源文件加载），供上述各处复用；hex 家族一律要求偶数位纯十六进制字符，其他格式解析失败明确报错、绝不静默降级成 base64。

## 清理项

- `crypto_falcon_kg.js`：删除从未被调用、且引用本文件并不存在的 offset 版辅助函数的 `ffSampling_fft_dyntree` 残段与空 `copyWithin`；去掉硬编码 `/data/workspace/dist/...` 的 require 回退，改为明确报错。
- `crypto_frodo.js`：不再在 3 组参数循环里反复覆盖裸 `FrodoKEM` 别名，只保留按参数集具名的 `FrodoKEM_<ID>`。

## 验收

- `t_b257.js`：52/52 全绿（b257 四组输入语义、截图 3 个真 bug、清理尾巴、加载完整性）。
- `t_b258.js`：73/73 全绿（本批六组 + 清理项，含动态抛错 / 合法输入不误伤 / 官方向量往返抽样）。
- ALGOS 635 条、脚本顺序 226 项、加载错误 0；`index.html` 12 个 `<script>`，`bundle-algo.js` 156 个源文件 / 2372 KB 已重建，版本衍生文件由 `_ver.js` / `_genver.js` / `_genver_md.js` 刷新。

## 如实说明

- 本批修的是**通读前 50 个文件**（清单 1–50）时读出的确认 bug；清单 51–162 共 112 个文件仍未逐文件人工通读，不能宣称「CryptoJS 全部 bug 已找完」。
- 记录为候选、需 KAT 确认的两项未动：`crypto_falcon_kg.js` 与 `crypto_falcon.js` 的 l2bound 不一致；`reg` 未加载时的静默降级包装（属打包兼容写法）。

# b257 · CryptoJS 全目录输入语义收口与半成品交付补全（2027-01-01，635 → 635）

类别 **PATCH**（`4.8.11`，批次 `b257`）：全目录复核的输入契约修复 + 清理尾巴 + 把停在半成品的 b257 源码改动收成可交付包。无算法条目增删、无官方向量口径变化、无输出字节变化。

## 四组输入语义修复（15 个文件）

1. **A 组 · 奇数位 Hex 静默前补 0（11 处）**：`blake2p` / `blake2x` / `det_sig` / `drbg` / `kdf_addr` / `kdf_nist3` / `merkle` / `nistkdf` / `pc_eax` / `srp6` / `xts_multi` 的局部 Hex 解析都写着 `if (s.length % 2) s = '0' + s;`，用户少填一位时被悄悄左移，还照样给出"成功"结果。现统一改为明确报错（带实际位数），与 b256 修掉的 `merkle` 声称树根同类。
2. **B 组 · 解析失败静默降级（2 文件 3 处）**：`crypto_aegis.js` 把 `catch` 降级成空 `Uint8Array`，`crypto_kasumi_mode.js` 把失败回退到 `u8(s.replace(...))`。现输入前先用 `chkHex` 严格校验偶数位十六进制（含逗号分段的 AD/数据两段），非法字符与奇数位直接报错，不再产出"合法"空结果。
3. **C 组 · 版本字节/地址前缀越界截断**：`crypto_b207.js` 的 strkey 版本字节与 ss58 前缀经 `Uint8Array` 隐式模 256 截断，填 999 与填 231 得到同一地址。现统一校验 `0~255` 并注明本实现为单字节前缀。
4. **D 组 · nhpoly1305 假参数栏**：`crypto_adiantum.js` 的 `nhpoly1305` 条目声明了「tweak」参数栏却完全不读（tweak 属于 Adiantum 层的 `adiHash`）。删掉该声明并在 info 里写明原因。

## 截图复核与"不活跃"清理

- 复核前轮逐文件读出的 3 个真 bug：`crypto_decaf448.js` 的字面 `\n`、`crypto_hpke.js` 写死 base64 导致 Hex 输出解不回来、`crypto_b227.js`（GIFT-COFB）`parts()` 不校验密钥/nonce 长度使短密钥与全零密钥同密文——三处均已修好，本批用动态断言固化（短密钥/短 nonce 抛错、同参数密文稳定）。
- 按"不管活不活跃"要求清掉 4 处尾巴：`crypto_b227.js` 的 `if(ml>0||m.length>0){}` 占位空语句、`crypto_obf_common.js` 里 `lsctVersion()` 硬编码 `'Version4.8.7 b253'`（改为中性回退）、`crypto_tiger.js` 的 `padLen` 死代码，以及删注释脚本留下的成片空行（79 个自有文件压成单空行，第三方 `luaparse.js` 原样保留）。

## 半成品收口

上一批 `dist/CryptoJS` 源文件已改、`_bundle_manifest.json` 已更新，但**未重建 bundle、未同步 index.html、未写验收、未升版本、未打包**，页面实际加载的仍是旧 bundle。本批执行 `node _build_bundle.js && node _sync_html_bundle.js`，刷新 `dist/VERSION` / `version.js` / 四语 README 徽章 / `SECURITY.md` / `version.md`，并按 `Laevatain_sky's Cryptography Toolbox v4.8.11+b257 Release.zip/.7z` 双包发出。

## 验收

新增 `t_b257` **52/0**：加载零错误、`ALGOS = 635`、顺序清单 226；四组 15 文件静态断言；`chkHex` / `decIn` / 越界校验 / nhpoly1305 条目契约；GIFT-COFB 短密钥与短 nonce 动态抛错；4 处清理尾巴；自有文件连续 3+ 空行归零；关键条目与 KEM 类条目存在性抽样。前轮"约 50 项检查剩 2 项对不上"已查清是断言口径不准（切片跨到下一 `reg` 条目、`ml-kem-768`/`bip39` 拼写与实际 id 不符），不是修复没生效，修正后全绿。全目录 `node --check` 通过。

**如实边界**：162 个 CryptoJS 文件仍未逐字人工读完，本批是「全目录输入契约静态复核 + 关键路径动态验收」；未做逐文件行为对拍。

# b256 · CryptoJS 逐文件人工复核：6 组真 bug（2027-01-01，635 → 635）

类别 **PATCH**（`4.8.10`，批次 `b256`）：逐个人工通读 CryptoJS 源文件后的输入语义与校验修复，无算法条目增删、无官方向量口径变化、无输出变化。

## 逐文件查到并修掉的 bug

1. **`crypto_otp.js` — `raw:` 共享密钥首尾空格被吞**：`parseSecret()` 一进来就对整串 `.trim()`，导致 `raw:` 前缀密钥的尾随空格（密钥字节）被静默删除，与 b255 修掉的 BIP-39 口令空格是同一类错误。现在先识别 `raw:` 前缀、只剥掉前缀前的排版空白，其余原样交给 `strToBytes`；`raw:` 的死分支一并清掉。
2. **`crypto_kdf_addr.js` — Shamir 门限缺范围校验**：`sss-split` 的 `t,n` 只判 NaN，填 `0,5` 会产出全零份额、填 `3,2` 则永远凑不齐；`parseShares` 的编号正则允许到 999，超出 GF(256) 会破坏拉格朗日插值。现在统一 `1 ≤ t ≤ n ≤ 255`，编号上限 255，`sss-recover` 的 t 同样限 1~255，报错带实得值。
3. **`crypto_ascon.js` — CXOF 定制串非法 Hex 静默降级**：`ascon-cxof128` 里 `hexToBytes` 被 `try/catch` 包住，失败即 `z = 空`，用户以为的域分隔其实没生效却拿到"合法"输出。现在先严格校验偶数位 Hex（允许 `0x` 前缀与两侧空白），不合法直接报错。
4. **`crypto_spake2p.js` — 注册条目忽略密钥栏口令**：`spake2p-register` 的 `keyLabel` 写「口令（任意字符串）」且 `key: true`（主逻辑强制要求填写），但 `enc` 只从输入区 `b` 取口令，`k` 完全没用。现在优先取密钥栏，密钥栏为空时回退输入区，既有 KAT 调用方式不变。
5. **`crypto_merkle.js` — 声称树根奇数位 Hex 被补 0**：`h2b()` 会对奇数长度自动前补 0，`merkle-proof` 的参数栏「声称的树根 Hex」没有先校验，63 位输入会被悄悄左移再参与比对。现在严格校验偶数位 Hex 后才解析。
6. **`crypto_luaobf_adv.js` — 多态种子仍走 `Math.random`**：`O.seedFor('ultra')` 是 CryptoJS 里最后一处 `Math.random`，b252 统一 CSPRNG 后留了尾巴。现改由 `lsctRandomBytes(4)` 拼 32 位种子（并保证非零），纯混淆种子、不涉及密钥或熵，官方向量不受影响。

顺手把 `crypto_bip.js` 里子密钥序列化前缀 `0x00` 改成显式赋值并注明用途，主节点只计算一次；`crypto_bip39.js` / `b377_gen.js` / `b377_h2c.js` 逐行复核无新增问题。

## 验收

新增 `t_b256` 固化 6 组修复行为；既有核对：BIP-32 24/0、Ascon XOF/CXOF 10/0、Ascon-Hash256 官方向量 1025/0、Bech32 输入 14/14、Lua 混淆 b222 44/0、SPAKE2+ 界面 11/0、`t_b255` 38/0、`t_b254` 47/0、`t_b377_vec` 73/0，核心回归全绿。

交付物按 `Laevatain_sky's Cryptography Toolbox v4.8.10+b256 Release.zip/.7z` 双包发出。

# b255 · BIP-39 NFKD/口令空格修复 + BLS12-377 深度优化（2027-01-01，635 → 635）

类别 **PATCH**（`4.8.9`，批次 `b255`）：纯输入语义修复与代数内核提速，无算法条目增删、无官方向量口径变化、无输出变化。

## 深度查到的 bug（CryptoJS 全目录 162 文件扫描）

1. **BIP-39 passphrase 被 `.trim()`**：`bip39-seed` 参数栏口令走 `String(p||'').trim()`，前后空格被吞，BIP-39 规定口令原样进入 salt。现改为 `nfkd(p||'')` 保留全部空白。
2. **缺 NFKD 统一化**：`mnemonicToSeed` 的 password 与 salt 都未做 NFKD，全角/组合字符口令派生出错种子。现助记词句与口令统一走 `String.prototype.normalize('NFKD')`（老 WebView 异常时原样回退）。
3. **`mnemonicToSeed` 未规范化助记词**：大小写、多空格、NBSP、全角空格、换行输入会产出不同种子。现 `normMnemonic()` = NFKD → 空白折叠单空格 → 去外层空白 → 小写 → 再 NFKD，PBKDF2 password 与词表查找共用同一规范句；`mnemonicToEntropy` 与 `bip39-mnemonic` 解密入口同口径。
4. **BIP-32 助记词路径同源 bug**：`crypto_bip.js` 的 `bip39ToSeedSync` 用裸 `trim().replace(/\s+/g,' ')`（无 NFKD），且 `bip32` 条目的第二密钥栏 passphrase 又被 `String(k2||'').trim()` 吞掉空格。现两处均与 `bip39-seed` 同源，官方向量不变。

## BLS12-377 深度优化（b377_gen.js / b377_h2c.js）

- `b3f12mul`：12×12 朴素卷积（144 bigint 乘）→ **Karatsuba 分治** 12→3×6→9×3（81 乘）+ 单次 `b3Fold` 归约，实测 **3.3x**。
- `b3f12sqr`：专用对称平方（78 乘，无中间求和），不再走 `b3f12mul(a,a)`。
- `b3f12inv`：多项式扩展欧几里得主路径 → **Itoh–Tsujii 加法链**（`E=1+p+…+p¹¹`，11=6+5、6=3+3、5=3+2、3=2+1、2=1+1），9 次 FQ12 乘 + 1 次 FQ 逆；利用 `p≡1 (mod 12)` 得 `w^p = (-5)^((p-1)/12)·w`，Frobenius 退化为**对角系数乘** `c^(ik)`，实测 **4.3x**。EEA 保留为 `b3f12invEEA` 作交叉裁判与异常回退，零元素显式报错。
- `b3f12pow`：二进制法 → **4-bit 固定窗口**（预计算 16 项，每窗口 4 次平方 + 至多 1 次乘）。
- `b3g1Mul` / `b3g2Mul`：裸 double-and-add → **width-4 固定窗口**；抽出 `b3g1MulWindow` / `b3g2MulWindow`（不做 mod r），`b377_h2c.js` 的 `b3g1MulRaw` / `b3g2MulRaw` cofactor clearing 复用同一核心。
- 配对端到端 `183ms → 105ms`（1.76x，本机 Node），输出与 b254 逐字节一致。

## 验收

新增 `t_b255` **38/0**：BIP-39 官方 TREZOR 种子、Node 独立裁判（带空格 / 全角 / 组合字符口令）、6 种助记词变体、BIP-32 两条路径同源、30 组随机 FQ12 差分（ITI 逆 == EEA 裁判、`Frob == a^(p³)`、`mul(inv)=1`）、配对输出一致。
`_diff377.js` 以 b254 发布包中的旧 `b377_gen.js` 为原版裁判，**245/0** 差分（f12mul/sqr/inv/div/pow、Frob、g1Mul/g2Mul）；`t_b377_entry` 6/0、`t_b377_vec` 73/0 官方向量全绿。

交付物按 `Laevatain_sky's Cryptography Toolbox v4.8.9+b255 Release.zip/.7z` 双包发出。

# b254 · 口令派生方式在全部有密钥框条目上可切换（2027-01-01，635 → 635）

类别 **PATCH**（`4.8.8`，批次 `b254`）：纯 UI 输入编码修复，无算法条目增删、无官方向量口径变化、无输出变化。

## 用户反馈
在 BIP-85 等非对称条目上点「原始密钥 · Hex（不经 KDF）」后下拉立刻被改回「口令（走 KDF 派生）」，视觉上等于点不动；同类问题覆盖所有非对称、编码、KDF、MAC 与后量子条目。

## 根因与修复
1. `keyInputEncoding()` 原白名单只有 `argon2id|argon2i|argon2d` 三条（b238），`syncKeyModeUI()` 对其余条目把 `els.keyMode.value` 强制归 `pw`。现改为「凡 `a.key` 且非对称 KDF（非 `keyModeCapable`）」均放行，覆盖下拉实际可见的全部 313 个非对称条目。
2. 新增三路分流：`keyArgon2Enc()` 保持 Argon2 三条返回 `Uint8Array` 字节口令（b238 语义不变）；`keyInputAsHex()` 依 `keyLabel` 判定 Hex 语义条目，解码字节经 `keyBytesToAlgoKey()` 归一为 **hex 字符串**，文本/口令语义条目归一为 UTF-8 字符串（非法 UTF-8 回退 Latin-1），避免 `String(Uint8Array)` 变成逗号串破坏 `hexToBytes(String(k))`。
3. 下拉文案按三态分派：Argon2「仍经 Argon2 派生」、其它条目「按算法语义输入」、对称条目「不经 KDF」；非对称条目禁用「随机生成」。
4. 切算法时统一归一 `pw`（原先只归非 capable 条目），修掉从非对称 raw 态切回 AES 会残留原始密钥模式的问题；全局 `KEY_MODE` 在非对称条目上恒为 `pw`，不污染对称加密路径。
5. **顺带真 bug**：解密入口 `runDecrypt()` 原先漏调 `keyInputForAlgo()`（b238 只接了加密），非对称条目解密时所选编码不生效，本批补齐。

## 验收
新增 `t_b254` **47/0**：复现 BIP-85 点击、BIP-85 官方向量（Python 独立裁判 `a8117f2b…`）、raw/rawb64/rawdec 同字节等价、11 个其它条目可切、Hex/文本两类归一、非法输入报错、Salsa20 enc→dec 往返、Argon2 与 AES 回归。`t_pro_mode_all` 断言同步到新语义后 **26/0**（1905 态无异常）；`t_b238` 31/0、`t_b253` 27/0、`t_b252` 42/0、`t_b248` 24/0、`t_b203` 37/0、`t_b210` 37/0 全绿。

交付物按 `Laevatain_sky's Cryptography Toolbox v4.8.8+b254 Release.zip/.7z` 双包发出。

# b253 · 深度自查、SPDX 头复原、注释分层与交付物规范（2026-12-27，635 → 635）

类别 **PATCH**（`4.8.7`，批次 `b253`）：修 bug、复原合规头、文档与打包规范。
无算法条目增删、无官方向量口径变化、无输出变化。

## 深度自查：两个真 bug

1. **dec 通道回退错调 enc（严重）**：`wwRun(a, bytes, key, param, fmt, 'dec')`
   供 CME「由 sk 展开 pk」使用，但 `wwFallback()` 不接收 `op`，5 个回退入口
   （ack 超时、busy 超时、fatal、错误码降级、postMessage 失败）一律调 `algo.enc`，
   且把 `Uint8Array` 直接喂给期望字符串的 `dec`。结果是 Worker 一旦回退，
   「导出公钥」会变成重新生成密钥对。现 `wwFallback` 与 `wwRun` 的直接分支
   均按 `op` 选 `dec`/`enc`，dec 时先用 `bytesToStr` 复原字符串参数；
   `pending` 登记 `op` 以便回退时复原。
2. **首任务预热进度冒用任务 id**：首任务触发 `wwWarmRun` 时该 job 已注册，
   预热分片内 `__LSCT_PROGRESS` 经 `wwActiveCtx()` 找到真实任务上下文，
   把预热进度以任务 id 发到状态栏。现 `step()` 执行期把 `WW_CTX` 换为
   `{warm:true}` 并用 `finally` 恢复，进度钩据此静音计数。

另修：四语 README 的 badge `alt` 长期停在 `4.7.0 b236`；根 `CHANGELOG.md`
停在 b232，与 `dist/CHANGELOG.md` 不同步。

## 删注释脚本的两个后遗症（本批复原）

- **SPDX 头丢失**：此前批量删注释把「无关紧要的注释」与许可头一起删了，
  并留下大量连续空行。现给 57 个文件复原标准 AGPL-3.0-only 头（含 §13 网络条款），
  覆盖 `UI/`、`Multilingual/`、进包的 5 个根 JS；生成器给 `bundle-i18n.js` /
  `bundle-ui.js` 生成头补 SPDX 行（`bundle-algo.js` 顶层不加，其 156 份成员头
  原样进入产物，许可核验精确计数不变）。
- **连续空行**：进包 JS 中 >=3 连续换行压成一个空行，共清理 170+ 个文件；
  生成 bundle 的拼接段与第三方 `luaparse.js` 原文保持不动。
- **重要注释恢复**：按「哪一层在哪里」的口径，`crypto_worker.js` 加 13 条单行
  分层导航注释（依赖加载 / 全局状态 / job 生命周期 / 进度与取消检查点 /
  算法索引 / 能力探针 / 编解码 / 错误分类 / 预热 / 批量 / 单任务 / 消息入口），
  四个根大文件各加 3–6 条分区注释。仍不写长块设计说明。

## 交付物规范（面向 GitHub Release）

- 同时产出 `.zip` 与 `.7z`；命名统一为
  `Laevatain_sky's Cryptography Toolbox v{MAJOR.MINOR.PATCH}+b{批次} Release.zip/.7z`
- `_pack.sh` 从 `dist/VERSION` 读版本与批次动态生成文件名；
  `_verify_zip.py` / `_verify_license.py` 同步按新命名定位产物

## 文档同步

`CHANGELOG.md`（根 + dist）、四语 `README`、`SECURITY.md`、`CODE_OF_CONDUCT.md`、
`NOTICE`、`THIRD_PARTY_NOTICES.md`、`版本规则.md`（新增交付物命名节）、
`b205_roadmap_scope.md`（b253 路线图余量）全部同步到本批。

## 验收

新增 `t_b253` **27/0**：动态验证 dec 回退真调 dec 且收到字符串、enc 回退不受影响、
Worker 不可用直分支按 op、预热进度不冒用任务 id 而真实任务进度照常、
SPDX/-only 口径/空行/分层注释/文档 alt 静态核验。全套回归异常脚本 0，
许可 92/0，zip/7z 独立核验，干净解压复跑全绿。


# b232 · 路线图可落地批次：BLAKE2X / Paillier / XTS 多扇区（2026-12-18，629 → 635）

本批类别 **MINOR**（`4.5.4 → 4.6.0`，批次 `b231 → b232`）：净增 6 个算法条目，
全部按「有官方参考实现 / 独立裁判」口径落地，未动任何既有条目。

## 落地（算法侧 5 条 + 模式侧 1 条）

- **算法 F**：`blake2xs` / `blake2xb`（BLAKE2X 可变长度 XOF）。官方
  `BLAKE2-master/ref/blake2xs-ref.c` / `blake2xb-ref.c` 编译成包外 C 裁判，
  **576 组**（2 算法 × 2 密钥态 × 18 种输出长度 × 8 种消息长度）逐字节通过。
  实现要点：根节点参数块 fanout=1/depth=1、xof_length 绑定目标长度；
  输出块参数由根参数 memcpy 而来且 xof_length 不变，逐块按 node_offset 派生。
- **算法 G**：`paillier-keygen` / `paillier-enc` / `paillier-hom`
  （Paillier 加法同态三职责）。包外独立 Python 裁判 **75 组**
  （密钥生成 3 / 加密 63 / 同态加·标量乘·解密 9）逐项对拍。
  明确标注「非标准官方 KAT，独立双实现交叉对拍」；固定随机数 r 仅用于确定性验收，
  info 写明实际应用须用安全随机数且不可复用。
- **模式 M**：`aes-xts-multi`（IEEE 1619 完整多扇区）。复用 `crypto_xts.js` 导出的
  `XTS.xtsCrypt` 内核，新增分单元与扇区号递增；包外独立 Python 裁判
  （pycryptodome AES-ECB 另写 XTS + CTS + 多扇区链）**64 组**双向逐字节对拍，
  含 32/64 字节密钥、起始扇区 0/1/7/255、长度 32..1536 与非整块尾部（CTS）。
  明确标注「非 IEEE 官方 KAT 文件」，不声称与厂商实现互操作。

## 验收

新增 `t_b232` **18/0**、`t_b232b` **23/0**；核心回归 30 套全绿，
许可 92/0，zip 独立核验 `INDEPENDENT_OK`，干净解压复跑全绿。
KAT 落在 `testvectors/b232_blake2x_kat.txt`（576 行）与
`testvectors/b232_paillier_xts_kat.txt`（139 行）。
纯 JS，零 TypeScript / WASM / CDN / 联网依赖。

## 如实边界

路线图其余条目（UMAC/VMAC、HAVAL、PSBT/Taproot、LWC 其余决赛族、
Fortuna/Yarrow、COLM/CLOC/OTR、chunked AEAD 等）**本批未做**：
本地无官方向量或参考实现锚点，按「拿不到官方向量不上线」留白。
本批把两份路线图中所有「本地锚点确凿、可独立裁判」的条目一次做完。


# b231 · GG20 完整 CGGMP21 多方传输层（2026-12-18，629 → 629）

本批类别 **PATCH**（`4.5.3 → 4.5.4`，批次 `b230 → b231`）。纠正一处口径错误：
项目托管在 GitHub Pages（https 在线静态站），此前把「零联网依赖（构建口径）」
误写成「file:// 单机运行」，并据此宣称无真实多方信道 —— 该理由不成立。
静态页同样可以有 BroadcastChannel / WebRTC 组网，本批把多方层补齐。

## 落地

- **FS 会话域分离**：六个 ZK 构件的 `challenge / prove / verify` 增加**可选**
  `sid` 参数，前缀 `sid|<sid>|` 进入 Fiat–Shamir 挑战串；不传时与旧版逐字节
  一致（629 条目、全部既有向量与回归零影响）。分布式路径全程带 sid。
- **可插拔传输层**（`CryptoJS/crypto_gg20_net.js` → `GG20_NET`）：
  - `loopback()` 同页多 party 实例，消息深拷贝隔离；
  - `broadcastChannel(sid)` 同源多标签页广播；
  - `webrtc(signaling, opts)` 跨设备 `RTCPeerConnection` 数据通道；
  - `websocket(url)` 信令适配器；`createSession` 每方独立 inbox。
- **消息完整性 + accountability**：消息带 `sid / phase / party / seq / digest`；
  `collect` 抓 sid 不匹配、摘要篡改、同阶段双播（equivocation）、缺席丢包，
  一律 `identifiable abort` 定位到具体参与方；`adjudicate` 供各方独立复核
  同一证据得出同一 culprit。
- **分布式编排** `runDistributed`：每方独立持有 `aux_i / rp_i / pk_i / x_i`，
  消息经 BigInt→字符串序列化走传输层，接收方独立验证 Π^enc / Π^aff-g /
  Π^dec（含 sid 挑战重算）；keygen 广播 Π^log + Π^mod/Π^fac、
  refresh 用各方零常数项刷新多项式相加 + VSS 校验 + Paillier 轮换、
  presign/sign 两轮 MtA 拆分到双方、δ 与 s 由各方独立聚合。
  2-of-3 与 3-of-3 均产出标准可验证的 ECDSA 签名。
- 文案全面改口径：八语算法说明、`sec.gg20` 八语提示、`_build_bundle.js`
  与 `crypto_threshold.js` 注释、`生产可用性清单.md`、README 的 `file://`
  兼容性措辞。

## 如实边界

默认 `loopback` 是同页验收；真·跨设备运行需配置 WebRTC 信令服务器。
UC 形式化安全证明属论文层面结论，本项目未做形式化验证与专业审计，
也不与其他 CGGMP21 实现互操作。真实资产仍优先 FROST（RFC 9591）。

## 验收

新增 `t_gg20net` **48/0**：序列化与 digest、sid 隔离 / 篡改定位 /
双播定位 / 缺席定位、六类证明 sid 域分离生效（换 sid 验证失败）、
四种适配器形态、2-of-3 / 3-of-3 分布式端到端签名、分布式消息篡改
定位到 party。既有 `t_gg20full` 59/0、`t_gg20zk` 65/0、核心回归
30 套全绿，许可 92/0，zip 独立核验 `INDEPENDENT_OK`，干净解压复跑全绿。
纯 JS，零 TypeScript / WASM / CDN / 联网依赖。


# b230 · GG20 完整 CGGMP21 协议层编排（2026-12-18，629 → 629）

本批类别 **PATCH**（`4.5.2 → 4.5.3`，批次 `b229 → b230`）：把既有 `gg20`
从「一堆证明堆在签名函数里」重构为按论文阶段编排的协议层，输出格式与
条目语义均不变（仍为十进制 `r,s`），无新增、无删除条目。

## 落地：五阶段协议层

- **setup**：`gg20Setup` 为每方生成**独立的 verifier-provided** `aux_i`
  （供 Π^fac）与 `rp_i`（供本方 MtA 证明），两者分离；生成 128 hex 的 `sid`
  绑定会话，并进入各方广播摘要与 presign 一致性哈希。
- **keygen**：`gg20KeyGenFull` 在 b229 的 Π^mod / Π^fac 之上接 **Π^log**
  （把 `c=Enc_pk(x_i)` 与 `X_i=x_i·G` 绑死，并校验承诺点与份额 EC 点一致）。
  新增 `gg20PolyFromShares`（拉格朗日插值还原真实多项式系数）、
  `gg20GroupPublic`（`p(0)=Σλ_i(0)·share_i`，**纠正了「ΣX_i 即群公钥」的误解**）、
  `gg20VssCommit` / `gg20VssVerifyShare`（Feldman VSS，逐份校验
  `g^{s_i} == ∏ C_j^{i^j}`，篡改份额或承诺立即失败）。
- **refresh（proactive）**：`gg20RefreshFull` 用**常数项为 0** 的刷新多项式
  更新份额、做新份额 VSS 校验、轮换各方 Paillier 密钥并重做 Π^mod / Π^fac，
  最后校验群公钥与群私钥常数项均不变。
- **presign / sign**：两轮 MtA 沿用 b229 的 `gg20MtAZK`（Π^enc / Π^aff-g /
  Π^dec），新增 presign 一致性哈希 `preHash`（绑 `sid / r / Gamma / bcHash`）。
- **identifiable abort**：`gg20Abort(phase, party, why)` 抛带
  `code=CGGMP_ABORT` / `phase` / `party` 的错误；keygen 的 Π^log/VSS 失败定位到
  具体参与方，presign 的 MtA 证明失败定位到 `ids[j]`。
- 返回值 `zk` 扩为 `scheme`(六类证明) / `phases`(五阶段) / `sid` / `preHash` /
  `abort` / `proofs`（新增 `log / refresh / rotate / vss` 计数）。

## 如实边界（不谎称「完整 CGGMP21」）

这是**单机演示对协议结构的完整编排**，不是 UC 安全模型下的完整 CGGMP21：

- 无真实多方通信 / 广播信道、会话隔离、erasure；所有份额同页使用，
  `aux_i` 由本机生成而非真实验证方；
- 非交互 Fiat–Shamir 转录格式属实现选择（论文与官方实现均未规定），
  `sid` **只在协议层**做一致性绑定，未改既有 ZK 构件的挑战串，不伪称 FS 域分离；
- 未接 `Π^elog` / `Π^aff-g*` / `Π^enc-elg`：它们分别属 ElGamal、双 Paillier、
  CGGMP24 变体，本架构（单 Paillier + Paillier-MtA）**无对应密文**，
  硬接只会变成「为接证明另造密文」的假实现；
- 无跨实现互操作、无专业审计。真实资产仍优先 FROST（RFC 9591）。

## 验收

新增 `t_gg20full` **59/0**：插值/群公钥恢复、VSS 真实校验与篡改拒绝、
setup aux 独立与 sid 绑定、keygen 六类证明与作弊定位、refresh 群公钥不变、
2-of-3 / 3-of-3 全协议端到端、presign 证明破坏时的 identifiable abort。
`t_gg20zk` 扩到 65/0；核心回归 30 套全绿，许可 92/0，zip 独立核验
`INDEPENDENT_OK`，干净解压复跑全绿。纯 JS，零 TypeScript / WASM / CDN / 联网依赖。


# b229 · GG20 密钥生成期与解密份额证明落地（2026-12-18，629 → 629）

本批类别 **PATCH**（`4.5.1 → 4.5.2`，批次 `b228 → b229`）：继续补齐 `gg20`
的 CGGMP21 零知识证明，输出格式与条目语义均不变（仍为十进制 `r,s`），
无新增、无删除条目。

## 承接

b228 已在 MtA 接 Π^enc + Π^aff-g 并强制验证，但条目说明如实留了边界：
「未接密钥生成期 Π^mod / Π^fac 与签名末期 Π^dec，不构成完整 CGGMP21 实现」。
本批把前两者与 Π^dec 的真实接线点补上。

## 落地

- **密钥生成期 Π^mod / Π^fac**：新增 `gg20PaillierKeyZK(bits, aux, stats)`。
  原 `gg20PaillierKey` 用随机素数，不保证 Blum；这里改走 `GG18_MOD.genBlumModulus`
  （p≡q≡3 mod 4），并由 `GG18_MOD.prove/verify` 自证 `N=p·q`、`gcd(N,φ(N))=1`，
  由 `GG18_FAC.prove/verify` 自证无小因子。原函数**保留不动**，独立测试与兼容路径不受影响。
  Ring-Pedersen 参数全轮共用一份，同时作 Π^fac 的 aux。
- **Π^dec 接在真实密文上**：Π^aff-g 的 `Y = Enc_A(betaP, rhoY)` 本来就是
  「β 盲化因子」的密文，且 `betaP < q < 2^ℓ` 恰好满足 Π^dec 的 `|y| < 2^ℓ` 口径。
  于是在 `gg20MtAZK` 内由 B 方（知道 `y` 与 `rhoY`）生成 Π^dec 证明，A 方验证
  「Y 的明文 mod q == 公开标量 X」，并钉死 `pfDec.C === pfAff.Y` 与
  `beta = −pfDec.X (mod q)`——**β 份额声明被真实约束**，不是为接证明另造密文。
- 返回值 `zk.proofs` 扩为五类计数 `enc / aff / dec / mod / fac`，`zk.scheme` 列全
  五类证明；证明不过仍立即抛错中止，不返回未验证结果。
- 文案同步：`crypto_core.js` 的 `info`、八语算法译文、`sec.gg20` 八语安全提示、
  `securityAudit` 文案、`_algometa.json` / `version.md` 重生成。
- 性能实测：2-of-3 带全套五类证明约 2.3 s（Π^mod 80 轮 × 2 方占主要开销），
  3-of-3 更慢；比 b228 的 0.7 s 慢约 3 倍，已在说明中如实标注为单机演示口径。

## 如实边界

仍是单机演示：Ring-Pedersen 参数由本机生成、份额同页使用，非交互版
Fiat–Shamir 的哈希输入格式属实现选择；**未做 identifiable abort 与密钥刷新**，
不与其他实现互操作，不构成完整 CGGMP21。真实资产仍优先 FROST（RFC 9591）。

## 验收

`t_gg20zk` 扩到 **61/0**：新增密钥生成期 Blum/Π^mod/Π^fac、小因子作弊被范围界拒、
Π^dec 与 Y 同源、声明标量偷换被 scalar 检查拒、三组验证钩子防假绿、
2-of-3 / 3-of-3 五类证明计数与端到端签名。核心回归 30 套全绿，
许可 92/0，zip 独立核验 `INDEPENDENT_OK`，干净解压复跑全绿。
纯 JS，零 TypeScript / WASM / CDN / 联网依赖。


# b228 · GG20 MtA 零知识证明落地（2026-12-18，629 → 629）

本批类别 **PATCH**（`4.5.0 → 4.5.1`，批次 `b227 → b228`）：修复既有条目
`gg20` 的协议实现缺陷，输出格式与条目语义均不变（仍为十进制 `r,s`），
无新增、无删除条目。

## 问题

`gg20` 此前只实现 Paillier + MtA 算术核心，MtA 消息不带零知识证明。
恶意参与方可加密 `m≈N` 的值，使 `m·(对方份额)+盲化` 在 `mod N` 下静默
回绕，份额被污染却不报错 —— 即 Alpha-Rays（2023）类攻击面，页面原挂
🔴 danger 提示。

## 落地

- 复用已有的 GG18/CGGMP21 证明套件（`GG18_ZK` 的 Π^enc、`GG18_AFF` 的
  Π^aff-g），新增 `gg20MtAZK`：A 方发 `cA = Enc_A(a)` 附 Π^enc 证明
  `|a| < 2^ℓ`；B 方回 `D = cA^b · Enc_A(y)` 附 Π^aff-g 证明响应正确性与
  `x/y` 范围。A 方强制重算 Fiat–Shamir 挑战、检查全部代数等式与范围界，
  并钉死 `pfEnc.K === cA`、`pfAff.C === cA`（防拼接攻击），证明不过立即
  抛错中止签名，不返回未验证结果。
- `gg20Sign` 每次签名生成一份 Ring-Pedersen 参数并共用；两轮 MtA
  （`k·gamma` 与 `k·w`）全部改走 ZK 通道，返回值附 `zk` 统计
  （`verified / proofs.enc / proofs.aff`），不改变 `r,s` 输出。
- 防御性检查：`b=0` 时 Π^aff-g 的承诺点为无穷远，给明确报错而非底层 null 崩溃。
- 文案同步：`crypto_core.js` 的 `info`、八语算法译文、`sec.gg20` 八语安全提示、
  `securityAudit` 的 `danger → info`、`_algometa.json` / `version.md` 重生成。
- 性能实测：`gg20Sign` 2-of-3 带全套证明约 0.7 s，与原算术核心同量级。

## 如实边界

仍是单机演示：Ring-Pedersen 参数由本机生成、所有份额在同一页面内使用；
**未接**密钥生成期 Π^mod / Π^fac 与签名末期 Π^dec，Fiat–Shamir 非交互版
哈希格式属实现选择，因此不构成完整 CGGMP21 实现，也不声称与其他实现互操作。
真实资产仍优先 FROST（RFC 9591）。

## 验收

`t_gg20zk` 41/0（含 Alpha-Rays 机理复现、篡改拒绝、拼接攻击、防假绿、2-of-3
与 3-of-3 端到端、条目 UI 往返）；`t_thresh` 11/0、`t_bundle` 22/0、
`t_i18n_sec` 25/0、`t_version` 27/0、`t_obf_head` 35/0 等正式回归全绿。
纯 JS，零 TypeScript / WASM / CDN / 联网依赖。


# b227 · GIFT-COFB 落地（2026-12-18，628 → 629）

本批类别 **MINOR**（`4.4.0 → 4.5.0`，批次 `b226 → b227`）：新增 1 个条目，
无既有条目语义变化。补上了 b226 留白的算法 J / 模式 H 组。

## 锚点

- `gift-cofb.zip`：NIST LWC 决赛提交包，含 `ref/encrypt.c`、`ref/gift128.c`
  与 **1089 条** `LWC_AEAD_KAT_128_128.txt`。
- `GIFT-COFB-spec.pdf`（v1.0）与 `gift-cofb-spec-final.pdf`（v1.1）规格全文，
  §2.5 COFB Authenticated Encryption Mode 已取全。

## 落地（1 条）

- `gift-cofb`：COFB 模式 + GIFT-128，128 位密钥 / nonce / 标签，rate 1、逆免除密。
  G 反馈、`GF(2^64)` 上 `2=α` / `3=1+α` 倍乘 mask、`Pad 10*`、AD 与消息末块
  `3^2` 域分离、标签生成与验证全部按官方 `ref/encrypt.c` 逐行移植。
  **官方 1089 条 KAT 全量逐字节通过**；同时把官方参考实现编译成包外 C 裁判，
  与 JS 实现做加解密差分对拍（含改 1 比特标签必失败）。
- **内核口径**：既有 `gift128` 条目内核与官方参考实现字节序不同（8 组向量实测
  全不匹配），故本条目自带按 `ref/gift128.c` 校准的 bitslice 内核；
  **既有 gift128 条目未改**，两者产物不互换。
- 参数格式 `nonceHex:ADHex`（nonce 默认 16 零字节、AD 可空），输出密文‖标签 Hex；
  认证失败明确报错，不返回未验证明文。

## 打包与口径

`_script_order.json` 追加两个文件，bundle 重建；`_algometa.json` / `version.md` 由
`_genver.js` / `_genver_md.js` 从运行期 ALGOS 重生成。官方 KAT 原文随包
（`testvectors/gift_cofb_LWC_AEAD_KAT_128_128.txt`），口径分级见
`testvectors/b227_kat.json` 的 `meta`。全批纯 JS，零 TypeScript / WASM / CDN / 联网依赖，
`file://` 直接可用；生成器 `_gen_b227.py` 不随包分发。

# b226 · 算法 E/F/K + 模式 K 落地（2026-12-18，622 → 628）

本批类别 **MINOR**（`4.3.4 → 4.4.0`，批次 `b225 → b226`）：新增 6 个条目，
无既有条目语义变化。本批选定组：算法 E/F/J/K + 模式 H/K。

## 落地（6 条）

- `trivium`：Trivium（eSTREAM / ISO 29192-3），288 位 NLFSR、1152 轮初始化。
  **官方 KAT**：eSTREAM Set 1 / Set 6 两组各 64 字节密钥流逐字节通过；
  密钥/IV 位序与 keystream 打包按官方向量校准。
- `hc128`：HC-128（eSTREAM Profile 1），P/Q 双表、1024 步初始化。
  **官方 KAT**：Crypto++ `TestVectors/hc128.txt`（eSTREAM `hc-128.c` 参考实现生成）5 组逐字节通过。
- `lightmac`：LightMAC 结构的 LsCT 参数化实现（AES-128 / 12 字节块 / 4 字节索引 /
  双密钥 / 域分离）。独立 Python 裁判逐字节对拍，**非 ISO 官方 KAT**，info 已声明不互操作。
- `jcs`：RFC 8785 JSON 规范化，输出规范化 UTF-8 字节 Hex。
  **官方测试数据**：§3.2.2 UTF-16 排序例 + §3.2.3 期望 hex。
- `asn1-der`：ASN.1 DER 只读结构解析（TLV / OID / SEQUENCE 等），独立 Python 解析器交叉对拍。
- `stream-chain`：STREAM/CHAIN 分块 AEAD，规则取自 **age v1.2.1 官方 `internal/stream/stream.go`**
  （88 位大端块计数 ‖ 末块标志、整块倍数不多空末块、满长末块重试、末块后禁止尾随）。
  独立裁判为 Python cryptography ChaCha20Poly1305，含 65536×2 整块边界；**非 LWC 官方 KAT**。

## 两组留白（算法 J / 模式 H）

GIFT-COFB 的 **NIST LWC 官方 7 条 KAT** 已写进两份路线图的 H/J 组注记，
但 COFB §2.5 完整伪代码（G 函数、mask 2^i3^j L、反馈与域分离）未取全，
按「拿不到可靠锚点不接线」留白，不放假实现。规格入口与 KAT 出处在留档文件里。

## 打包与口径

`_script_order.json` 追加两个文件，bundle 重建；`_algometa.json` / `version.md` 由
`_genver.js` / `_genver_md.js` 从运行期 ALGOS 重生成。全批纯 JS，复用
`aesMakeBlockFn` / `chacha20Poly1305Encrypt/Decrypt` / `sha256Bytes` 等既有内核，
零 TypeScript / WASM / CDN / 联网依赖，`file://` 直接可用。
期望值与口径分级见 `testvectors/b226_kat.json` 的 `meta`；生成器 `_gen_b226.py` 不随包分发。

# b225 · 社区公约与安全策略文档（2026-12-17，622 条不变）

本批类别 **PATCH**（`4.3.3 → 4.3.4`，批次 `b224 → b225`）：新增两份仓库级文档，
无条目、算法语义与运行时代码变化。

## 新增

- `CODE_OF_CONDUCT.md`：采用 Contributor Covenant v2.1 模板全文，仅把
  `[INSERT CONTACT METHOD]` 替换为维护者邮箱 `3660221094@qq.com`，其余逐字保留
  （含四级 Enforcement Guidelines 与 Attribution）。
- `SECURITY.md`：支持版本表（Latest 支持 / Older 不支持）、非公开渠道报告流程、
  必附信息（描述 / 复现步骤 / 潜在影响）与 7 天内响应、公开披露前协同修复。
  模板中的 `your-email@example.com` 占位符一并换成同一邮箱。

## 打包

`_pack.sh` 增加硬闸门：两份文档必须随包，缺一即终止；包内与 `dist/` 逐字节一致。

## 验收

新增 `t_docs_b225.js`：钉住 v2.1 章节完整性、邮箱与占位符、SECURITY 表格与
报告流程、`_pack.sh` 随包闸门、根/dist/包内三处一致、版本真源与四语 README 同步。

# b224 · 全条目一致性：密钥模式 UI 统一入口（2026-12-13，622 条不变）

本批类别 **PATCH**（`4.3.2 → 4.3.3`，批次 `b223 → b224`）：把 b223 的 HKDF 修复
推到全部条目并修掉切换态不一致，无新增条目、无算法语义变化。

## 全量盘点结果（622 条逐条模拟「选条目 → 选原始密钥 Hex」）

- 参数框隐藏 **0**、全局 `KEY_MODE` 污染 **0**、专属标签 `data-i18n-off` 锁缺失 **0**、
  placeholder 残留 **0** —— b223 的通用化（`keyModeCapable` / `restoreAlgoKeyLabel` /
  `applyProMode`）确实覆盖全部条目，不只是 HKDF。
- 394 个 key 条目里有 343 个带条目专属 `keyLabel`；其中 54 个属于「对称 + 未强制
  原始密钥」，确有口令 vs 原始密钥之分，选 raw 时按设计切成 Hex 提示。

## 本批修掉的两处残留

- **capable 条目切回 pw 时专属标签被顶掉**：`applyKeyMode` 在 capable 分支把 pw 态
  标签写死「密钥 / 口令」，像 AES 的「密钥（任意字符串，SHA-256 派生 32 字节）」
  这类说明在同一条目内切一次模式就再也回不来。现在 pw 态恢复条目自己的
  `keyLabel` 并保留翻译锁。
- **切换算法后界面与全局 KEY_MODE 分叉**：从「AES + raw」切到 HKDF，`updateAlgoUI`
  把全局 `KEY_MODE` 复位为 pw，但 `keyMode.value` 仍是 raw、标签已换成条目专属派生
  说明——界面说 raw、实际走 pw。根因是 `applyKeyMode` 是 init 局部函数，
  `updateAlgoUI` 调不到，两条路径各写各的。现在抽出全局 `syncKeyModeUI()`，
  切换算法与改下拉共用同一份逻辑，非 capable 条目把下拉值一并归一到 pw。

## 验收

新增 `t_pro_mode_all.js`：622 条逐条断言专业模式常显、专属标签与锁、raw 态标签
口径、`KEY_MODE` 不被污染、placeholder 不残留、切换态 UI/全局一致，并复核关闭
专业模式后逐算法显隐仍在、HKDF RFC 5869 A.3 官方向量、12 门 i18n、版本真源。

# b223 · 专业模式与 HKDF info 标签修复（2026-12-13，622 条不变）

本批类别 **PATCH**（`4.3.1 → 4.3.2`，批次 `b222 → b223`）：修 UI bug 与新增显示开关，
不新增算法条目、不改任何算法输入输出语义。

## 挖到并修掉的真 bug

- **HKDF 的 info 标签被覆写**：`applyKeyMode` 无条件把 `keyLabel` 改成
  「密钥（Hex 原始密钥）」/「密钥 / 口令」并替换 placeholder，而 HKDF 的
  `keyLabel` 是「info（可选，应用标识）」。选「原始密钥 · Hex（不经 KDF）」后
  标签被顶掉，切回「口令」也不会恢复；语言切换时还会被通用翻译覆盖。
  现在只有「对称 + 未强制原始密钥」的条目（真正有口令/原始密钥之分）才允许
  keyMode 接管标签，其余条目恢复条目专属标签并重新上 `data-i18n-off` 锁。
- **KEY_MODE 全局污染**：在 HKDF 这类条目上选 raw，会把 `KEY_MODE` 留成 raw，
  切回对称算法后口令被当作 Hex 原始密钥解析。现在切到不走口令派生的条目时
  强制复位为 `pw`。
- **参数框被成片隐藏**：`cipherRow` 按 `isSym` 整行隐藏，`applyKeyMode` 又隐藏
  KDF / Salt / 迭代 / 摘要四框，`updateModePadUI` 与 `applyKdf` 再按模式隐藏
  AAD / 标签长度 / nonce 检测 / IV 等。专业场景需要照着标准逐项核对参数，
  隐藏等于把信息拿走。新增**专业模式**（默认开启）：各显隐判据照旧跑完，
  最后统一摘掉 `hidden`，所有参数框常显；取消勾选才回到逐算法显隐，
  选择存 `localStorage`。开关文案补 12 门 i18n 译文。

- **宿主缺 TextEncoder/TextDecoder 时整页崩溃（深挖轮再发现）**：主逻辑第 168 行
  无条件 `new TextEncoder()`，jsdom 与部分老 WebView 不提供该全局，页面在此抛
  ReferenceError，后续脚本全部加载失败——表现为算法表空白、安全提示不渲染，
  此前全量回归里 `t_i18n_switch` 的 9 个红全是这个根因，不是翻译问题。现在浏览器
  路径不变，仅在缺失时挂等价的纯 JS UTF-8 编解码（含 surrogate pair / 4 字节序列）。
  该修复让 `t_i18n_switch` 17/9 → **27/0**。
- **测试自身写死旧快照**：`t_i18n_12` 钉死「主表 264 键 / 界面 260 键」，新增一个
  界面键即假红，改为「4 段长文键 + 界面键补齐 12 列」的结构断言；`t_ui_keys` 的
  「ALGOS 总数不变(366)」改为运行时读清单 `TOTAL|`（31/1 → **32/0**）。

## 验收

新增 `t_pro_mode.js`：复现「选 HKDF → 选原始密钥 Hex」操作，断言 info 标签与
placeholder 不被覆写、20+ 个参数框全部可见、专业模式关闭后回到按算法显隐、
HKDF 用 RFC 5869 官方向量验证 info 真实参与派生、切回对称算法后 KEY_MODE 复位、
12 门语言下开关文案不残留中文。

# b222 · Lua 混淆全档优化与深度修复（2026-12-12，622 条不变）

本批类别 **PATCH**（`4.3.0 → 4.3.1`，批次 `b221 → b222`）：只把错的改对、
只做输出等价的性能优化，不新增条目、不改输入输出语义。

## 挖到并修掉的真 bug

- **`seedFor` 注册断链**：`crypto_luaobf.js` 注册 `OBF.engines.lua` 时直接取
  `API.seedFor`，而 adv 在之后才挂上该函数，引擎对象里永远是 `undefined`。
  UI 文件输出通道据此传种子，导致 `ultra` 全量多态档的密钥、case 顺序、
  掩码常量每次都相同。改为转发调用。
- **`\z` 转义空白被改写**：`normalizeBareNewlines` 把短字符串里的裸换行换成
  `\010` 文本，却把 `\z` 之后的合法空白也当成裸换行。样本 `"A\z\n   B"`
  本应是 `"AB"`，20 档全部变成 `"A\n   B"`。现在识别 `\z` 并原样跳过其后的
  全部空白，与 `decodeShort` 的词法口径一致。
- **`len` 档把字节二次 UTF-8 编码**：`wideLua` 用 `O.utf8()` 写回由 `S()`（Latin-1）
  读出的正文，中文 UTF-8 字节被逐字节再编码，产物乱码。`wideSix` 一直用的是
  `B()`（l2b），这次把 Lua 分支对齐；`junk` 的纯 ASCII 垃圾块也一并统一。
- **大整数转 0x 在 32 位 Lua 被截断**：`numTransform` 允许到安全整数上限，
  `4294967296` 写成 `0x100000000` 在 32 位 Lua / fengari 里读成 `0`。
  收紧到 31 位正整数，超界保留十进制原文。
- **MBA 对超界数值做位运算**：`mbaNum` 与上行同一口径，超界值在 32 位 Lua 报
  "number has no integer representation"，改为退回 `numTransform` 不改写。
- **字典用普通对象命中原型链**：以标识符为键的字典一律用 `{}`，
  `__proto__` / `constructor` / `toString` 这类合法 Lua 局部名会命中
  `Object.prototype`。在 core 里表现为 `KW` / `GLOBALS` 误判成关键字或标准库全局、
  改名静默跳过；在 adv 的 `collectScopeRenames` 里更会直接把 token `push` 到原型上
  抛错，令 `scope` / `ultra` 档混淆失败。core 与 adv 的 `KW / GLOBALS / byName /
  decls / used / map / groups / nu / SET / seen` 全部改 `Object.create(null)`。

## 优化（逐字节等价）

- `lex` 的符号最长匹配由「遍历 30 个候选做 substr」改为首字符分派表，组内
  保持原顺序，最长匹配语义不变。
- 数字正则此前在每个 token 起点切 96 字符窗口，标识符 / 符号全是无效尝试；
  改为仅在数字或 `.` 后跟数字时执行。
- 1MB Lua 源码 `lite` 档实测 317ms → 约 250ms，`rename` 档 399ms → 约 320ms。

## 验收

新增 `t_luaobf_b222.js`：以 fengari（独立 Lua 5.3 VM）对 24 份新边界样本 ×
20 个 Lua 档做输出流差分，钉住 `\z`、大整数、中文 UTF-8、原型键局部名、
`seedFor` 多态种子与 lex 优化等价性。

# b221 · 优化与深度修复（2026-12-08，622 条不变）

## 优化
- `bytesToBase64` 由 `s +=` 累积改为 `parts.join`，逐字节等价；1MB ~1.2x、4MB ~1.3x。
  此前 `bytesToHex` 已做过同类改造，base64 这条一直漏着。
- `strToBytes` / `bytesToStr` 的字节判定由 `instanceof Uint8Array` 改为
  `ArrayBuffer.isView` + 构造标签：跨 realm（vm / iframe / Worker 边界）不再把
  字节数组交给 TextEncoder 转成 `"233,154,143"` 再哈希。b206 只在 sm3Digest
  修过一处，全局入口这次补齐。
- 单向条目点「解密」的提示按分组区分（哈希 / MAC / 只读解析），不再一律「单向哈希」。

## 修复的真 bug
- **切换算法后参数栏残留**：`names=_ovoy` 会留到下一个算法被当成自己的 param 读；
  现在按算法 id 变化清空参数栏、输出框与状态栏，同条目内调参不受影响。
- **报错后输出框留着上次结果**：加密 / 解密 / 混淆失败时 `#output` 仍显示上一次的
  成功报告，容易误判。三处 catch 统一清空。
- **连点两次【加密】出两个文件**：混淆档走捕获阶段的文件输出通道，绕过了主逻辑的
  `busy` 防重入；通道内补 `running` 锁。
- **变量名改名的语言词法错配**：`applyNames` 只有 Lua 词法，却包装了全部 `-obf-`
  条目。JS 模板字符串 / `//` 行注释 / `/* */` / Python `#` 注释 / `<!-- -->` /
  正则字面量里的 `_xxx` 文本会被误改。新增通用 scanner 按语言选择，Lua 保持原
  `walk` 不动；关键字校验也按语言扩展。
- **假成功提示**：多语言混淆产物本就不含 `_xxx` 辅助名，填 `names=` 静默无效，
  状态栏却回报「变量名参数已应用」。现在按 `report.noAux` 明确写出「该语言产物
  不含可改名的辅助变量（参数未生效）」。
- **模板字符串 `${}` 扫描状态错乱（深挖轮再发现）**：上一轮为支持插值改名加的
  分支处理完一个 `${}` 就跳出引号循环，导致插值之后的字面量被当成代码区改名，
  而闭合反引号之后的整段代码反被当作未闭合字符串吞掉（末尾 `const _k64a=1` 不改名）。
  重写为「字面量段 → 插值代码段 → 字面量段」逐段拼装，并支持嵌套模板串与转义。


## 附：两处陈年测试断言修正（不进交付包）

- `t_layout` 原写死顶层 `crypto_*.js` 仅 3 个，b210 起随包的本地
  `crypto_worker.js` 让它一直误报；改为 4 个并说明该文件是 Worker 而非算法脚本。
- `t_obf_native` 的 11 组固化 KAT 产物第二行含版本号，固化于 b192，之后每批
  VERSION 递增都会全红（唯一差异就是那一行版本串，产物长度不变）。比对时剥离
  第二行、其余仍逐字节严格，并另加断言钉住该行格式与当前 VERSION 一致；
  `Json/rust_php_obf_kat.json` 里独立运行裁判的固化值一个字节没动。
  已在 `b219` / `b220` 的历史解压副本上复现同样的 11 红，确认非本批引入。


按 `版本规则.md`：新增功能入口（通用词法）且修多个行为缺陷 → MINOR，
`4.2.7 → 4.3.0`，批次 `b220 → b221`，`v4.3.0+b221`。

# b220 · 混淆参数栏真正生效 / 变量名随机化（2026-12-07，622 条不变）

- **填 `names=` 没反应**：根因是【加密】按钮被 `ui_lua_obf.js` 在捕获阶段拦截，
  直接调 `eng.obfuscate()` 走文件输出通道，绕过了 `a.enc` 与
  `crypto_obf_custom.js` 的 `reg` 包装 —— 参数栏的值**没有任何人读**。
  现改为在该通道内读参数栏、混淆后过 `OBF.applyNames` 再写文件；
  92 个混淆档一次性全部生效，摘要里回报「已改名 X→Y」或「参数未生效」及原因。
- **10 个文件都有 `_z7nb`**：不是随机函数坏了，是引擎名字由「输入 token 的
  FNV-1a 哈希」派生，输入相同就永远同一组（设计上为验收逐字节复现）。
  引擎层保持确定性不动，**随机化只做在 UI 输出通道**：Lua 档未自定义名字时
  默认换一组随机辅助名，`seed=123` 可复现。密文池、段序、校验量一概不动。
  其它语言档注释/字符串词法不同，仅在显式填参数时改名，避免误伤字面量。
- 参数栏标签写清四种写法：`names=_z7nb:_ovoy`（改指定）、`names=_ovoy`（改首个）、
  `prefix=Foo`（全改）、`seed=123`（复现）、`report=1`（报告）；四语 README 同步。
- 单开的反混淆条目仍保持删除状态，还原能力归各混淆档自己的「解密」；
  内置自检修复、文档措辞中性化均不变。
- 按 `版本规则.md` 走 PATCH：`4.2.6 → 4.2.7`，批次 `b219 → b220`，`v4.2.7+b220`；
  VERSION / version.js / version.md / 四语 README / 署名回退快照 / 路线图口径同步。

# b219 · 自检不再卡死 / 删单开反混淆 / 参数栏可见（2026-12-07，623 → 622 条）

- **内置自检**：此前点一次会把页面冻住。根因是界面默认 KDF 为 argon2id（8 MiB 内存、
  多轮），每条往返派生两次密钥，纯 JS 实现单条约 10 秒，89 个对称条目就是十几分钟。
  自检只验内核可逆，故临时切到 legacy 派生并在 `finally` 原样恢复；另加单条 3s 看门狗、
  每 8 条让出事件循环、进度回调、返回结构防御与异常展开。真实加解密的 KDF 强度不受影响。
- **删掉单开的 `deobf` 条目**：还原能力本就挂在每一个代码混淆档自己的「解密」上，
  下拉里再放一个反向条目纯属绕路。`crypto_deobf.js` 只保留内核导出，
  算法选择器删 `c-obf-de` 子分类，i18n 分片清空；四个端到端测试改走混淆档 `dec`。
  清单去掉「反混淆」组，`TOTAL|623 → TOTAL|622`，四语 README / version.md / 验收脚本同步。
- **自定义变量名框**：功能此前已实现，但所有混淆档都没开 `param`，界面参数栏是隐藏的 ——
  等于没有入口。现给全部混淆档开 `param + paramOptional` 并挂一行短标签，
  `names=` / `prefix=` / `rename=` / `report=1` 都能直接填；不填时产物逐字节不变。
- 主界面加解密逻辑除自检调度外未改；AGPL-3.0-only / NOTICE / 十二门语言 / Web Worker 不动。
- 按 `版本规则.md` 走 PATCH：`4.2.5 → 4.2.6`，批次 `b218 → b219`，`v4.2.6+b219`；
  VERSION / version.js / version.md / 四语 README 版本行与徽章 /
  两处署名回退快照 / 路线图口径全部同步。

# b218 · 文档措辞中性化（2026-12-07，623 条不变）

- 面向读者的文档统一改为中性、无主语或法条式表述，不再出现对操作方角色的直白指称：
  * 四语 README 的 §13 段、安全免责声明、威胁模型引言；
    `Corresponding Source`、`Remote Network Interaction`、许可变更史等事实与校验锚点一字不动。
  * NOTICE、THIRD_PARTY_NOTICES.md、版本规则.md、CLEFIA 向量说明、
    CHANGELOG 既往各节同步换说法；历史事实本身不改。
  * 韩文版「自定义」义的标题也一并换成中性写法。
- **刻意保留**：AGPL 头注释法条原文、OFL 许可证逐字文本、CSS 文本选中属性、
  SM2 / SM9 / IBE 规范里的固定称谓、第三方 luaparse.js 原文。
  这些是规范用语或第三方逐字文本，改了反而失真；源码注释同样未动，避免功能风险。
- 致谢节「AI 协作」原样保留，本次未改。
- 版本按 `版本规则.md` 走 PATCH：`4.2.4 → 4.2.5`，批次 `b217 → b218`，`v4.2.5+b218`；
  VERSION / version.js / version.md / 四语 README 版本行与徽章 /
  两处署名回退快照 / 路线图口径全部同步。

# 变更记录

当前：**v4.1.0+b202** · 608 算法 · 最近一批 b206 落地 SM9 密钥交换 ZUC-256 / Rabbit / SNOW 3G（3 条，TS 35.247 / RFC 4503 / TS 35.217 官方向量逐字对拍）

> 本文件只留「每批一行要点 + 现状 + 边界」。验收明细在各测试脚本头部，
> 踩坑复盘不再逐批堆在这里。交付包 md5 与文件数以交付卡片为准。


## b206 · SM9 密钥交换（不改版本号，2026-12-06）

**新增 1 条（607 → 608）**：`sm9-keyxchg`，GM/T 0044.3-2016【第 3 部分】。
已提供 GM/T 0044.3 / 0044.4 官方 PDF、GmSSL 3 `sm9_exch.c` / `sm9test.c`
与 SM9-misc 全套测试数据（含 `sm9-key-ex.txt` 完整 KAT）。

**编号更正**：密钥交换是 **0044.3**；0044.4 是密钥封装/公钥加密。
此前路线图、CHANGELOG、锚定文件全误标 0044.4，已一并改正。

**独立对拍（新 `t_b206_sm9_exch.js`）**：
- `hid = 0x02`（交换专用）由 KAT 的 Q_A/Q_B 反推钉死，`0x03`（加密用）不复现；
- A1–A4 / B1–B3：Q_A/Q_B、R_A/R_B 与官方逐字节一致；
- B4：`g1 = e(R_A,de_B)`、`g2 = e(P_pub-e,P2)^r_B`、`g3 = g1^r_B` 与官方 384 字节逐字节一致；
- A5 走**独立路径**（`g1′=e(P_pub-e,P2)^r_A`、`g2′=e(R_B,de_A)`、`g3′=g2′^r_A`），双线性等式使三值与 B 侧相等；
- B5/A7：`SK_A = SK_B = C5C13A8F59A97CDEAE64F16A2272A9E7`（klen 16）逐字节一致；
- IDA="Alice" / IDB="Bob" 取自 GmSSL `sm9test.c`；rA/rB 补前导零后与 `sm9_exch.c` 硬编码一致。

**KAT 文本的一个坑**：原文每个 32 字节分量**独立省略前导零**，必须逐行左补；
首次按整段补零把 g1/g2/g3 错位 1–2 字节，探针当场抓红，已修并写进提取说明。

**可选确认码也已逐字节对拍**：`S_B` / `S_1` / `S_A` / `S_2`（标准 B6/A6/A8/B8，
SM3）与 `sm9-key-ex.txt` 的官方值全部一致。调试期一度误判「第三方口径未复现」——
根因是 **Node 探针跨 realm**：`new Uint8Array` 不是页面 `window.Uint8Array` 的实例，
直接喂 `sm3Digest` 会走 `strToBytes(String(input))` 分支（把字节数组转成
`"40,49,44,…"` 再哈希），算出假值；页面内条目用同 realm 字节数组即正确。
宽暴力 1920 组合全部未命中也是同一个坑。回归里已加断言钉死，并在源文件注释写明。

**内核改动**：`crypto_sm9.js` 仅追加一个 `__sm9Test` 只读导出钩子（配对 / G1·G2 点乘 /
Fp12 / SM3-KDF / SM3 / G1·G2 生成元 / H1），未改动任何算法逻辑或常量。
新条目 `dec` 实现「A 收到 R_B（可选附 S_B）后完成 A5–A8」，`S_B` 不匹配即抛
「从B到A的密钥确认失败」。

## b205 · 第 1 批·降轮 ChaCha（不改版本号，2026-12-06）

**新增 2 条（605 → 607）**：`chacha20-8` / `chacha20-12`，djb 2008 布局（64 位 counter +
64 位 nonce，16/32 字节密钥），双轮次数由 10 降为 4 / 6。与 RFC 7539 的 `chacha20`
不兼容，与已上线的 `chacha20-djb` 同布局。

**官方向量现成可用**：b203 取的 `testvectors/chacha_official.json` 里 `other.json`
含 **8 / 12 / 20 轮各 16 组 × 2 个 offset = 96 条** google/adiantum 官方密钥流，
当时只用了 20 轮的 50 条。本批机械提取成 `chacha_reduced_kat.json`，**不重新生成**。
`offset` 是块索引不是字节偏移（b203 踩过，已写进断言）。

**验收**：新 `t_b205_chacha.js` **141/0**——8/12/20 轮各 32 条逐字节对拍、
20 轮额外与已上线 `__chachaDjbTest` 校准（证明降轮实现没走样）、
三组全零 TC1 首块互不相同（**防「只注册不降轮」假绿**）、两条目 enc→dec 往返、
密钥/nonce/轮数三类边界拒绝。

**同批核对出的路线图过时项（非本批实现，仅纠正标注）**：
- 算法 E 组 **KASUMI f8 / f9** 实为已上线 `kasumi_f8` / `kasumi_f9`（下划线 id，
  上轮用连字符查漏了），`t_kasumi_mode.js` 跑 TS 35.203 官方测试集全绿；
- 算法 F 组 **K12 / KangarooTwelve** 实为已上线 `kt128`（`crypto_turboshake.js` 注册时
  名字就写「KT128 / KangarooTwelve」）；
- 故 b205 清单第 1 批去掉这两项重复劳动，剩 SNOW 3G UEA2/UIA2、Chaskey、
  BLAKE2xs/xb、StrKey/SS58、GIFT-COFB 待后续（需官方 KAT）。

**I 组 KAT 链接已给**：密钥交换是 **GM/T 0044.3-2016**（此前误标 0044.4，
0044.4 是密钥封装/公钥加密），官方 PDF 与 SM9-misc / GmSSL 测试数据链接见
`SM9_KAT_sources.md`；待喂入 `sm9_keyx_kat.json` 后按规矩接线，不放假实现。

## b204 · 算法 1 / 3 收尾（不改版本号，2026-12-06）

接上批：ZUC-256（算法 1）、Rabbit + SNOW 3G（算法 3）全部落地，**602 → 605**。

**新增 3 条**
- `zuc256`（3GPP TS 35.246 / 35.247）：256 位密钥 + 128 位 IV，LFSR 装填用 π 二进制
  展开的 7 位常数 d_i（`s_i = K_i‖d_i‖a‖b`，31 位），**48 轮初始化 + 工作阶段丢弃
  一拍**（ZUC-128 是 32 轮）。官方 TS 35.247 §5.3 三组各 32 个密钥流字 **96/96 逐字通过**。
  国密「ZUC-256 草案」（IV 25 字节 / 33 轮 / 带 MAC）是另一套，未在本条目实现。
- `rabbit`（RFC 4503 / eSTREAM Profile 1）：按 eSTREAM 参考实现 rabbit.c（等价 Crypto++
  rabbit.cpp）。关键三处与 RFC 文字写法不同：counter 更新在 next-state 之前且 g 用新 C、
  IV setup 改的是 counter C 不是状态 X、输出前先迭代一拍且每字按 LITTLE_ENDIAN。
  对拍锚点：Crypto++ 三组、eSTREAM 三组短向量、RFC 4503 A.1 三组 + A.2 三组带 IV。
  ⚠ **RFC 附录按大端打印 key / IV**，喂进参考实现需把 16 字节 key、8 字节 IV **整体反序**；
  输出侧 RFC 的 128 位打印与 eSTREAM 字节流差一次「每 16 字节块内反序」。
  ⚠ **官方勘误 EID 2504**：A.2 #3 原文漏印 2 位十六进制（`13`，94 字符应为 96），
  已按 eSTREAM 参考实现与 Python 独立裁判修正并留注。Crypto++ 源码注释亦记录 RFC
  发布向量与参考实现不一致，本实现两种布局都可逐字复现、默认用业界通用布局。
- `snow3g`（3GPP TS 35.216 / UEA2·UIA2）：16 级 LFSR + FSM，SR/SQ 两套 256 项 S 盒由
  OpenBSD / Open5GS 公有领域参考源码逐项提取；初始化 32 轮、keystream 前丢弃一拍、
  每字大端输出。官方 TS 35.217 Test Set 1–4 **4/4 逐字节通过**，另加 Test Set 2 的
  16 字节长流通过。

**验收**：新 `t_b204.js` **45/0**（含注册/加载、常数表、官方向量、往返、边界拒绝）；
既有 13 套回归全绿（bundle / i18n×4 / UI / splash×2 / XEX / hash_legacy / b203 / i18n_12）。
许可 AGPL-3.0-only、12 门语言、NOTICE 未受影响。

**收尾时修掉的一串一致性 bug（均为本批改动暴露，非算法错误）**
- `算法清单.txt`：b203 六条 + b204 三条共 **9 条从未列进清单**，TOTAL 却从 596 改到 602 又没到 605，
  README 却写「以 `TOTAL|605` 为准」——清单自己与文档打架。现 9 条按注册分组归位，32 段标注
  逐段等于实际条目、合计与 `TOTAL|605` 一致。
- README 统计表分项求和仍是 596、合计写 605，差的 9 条没分摊；编码 26→29、单向哈希 105→106、
  对称加密 137→141、认证加密 20→21，现分项和 = 合计 = 605。
- `t_b202_algo.js` / `t_b202_obf.js` 写死「算法总数 596」，加条目后假红；改为运行时读清单
  `TOTAL|` 与 `ALGOS.length` 比对，不再随批次漂移。
- `i18n_algo_b203.js` 残留一条 b203 期「已撤下注册」时的旧 `rabbit` 说明，与 b204 新说明重复；
  删旧留新，重建 `bundle-i18n.js`。
- **`_pack.sh` 漏复制 `NOTICE` 与 `LsCT_logo_clean.svg`**：此前靠手工塞 `_stage`，一跑全量打包
  就丢（本轮首次重打包即复现，许可核验当场崩在 `_stage/NOTICE` 缺失）。已在脚本里补两行 cp。
- `_verify_license.py` 写死「384 条目」与「602」文案，加 8 个 b204 文件后假红；改为逐项钉住
  必需文件 + 允许目录条目 + 与 dist 逐字节一致兜底。

**验收复核**：15 套回归全绿（bundle 22 / i18n_12 35 / i18n_cov 23 / i18n_algo 16 / i18n_err 15 /
i18n_sec 25 / UI 82 / splash 107 / splash_trigger 26 / XEX 19 / hash_legacy 57 / b203 37 / b204 45 /
b202_algo 158 / b202_obf 66），许可核验 92/0，包 CRC 全过。版本仍 4.1.0+b202（不改版本号），
AGPL-3.0-only、12 门语言、NOTICE、FSF 官方 LICENSE 全文未受影响。

**仍未做**（按「拿不到官方向量不上线」）：SM9 密钥交换（GM/T 0044.3-2016 KAT 待喂入，
本地 GmSSL 3.1.1 只有 sign/enc/KEM；此前误标 0044.4）、宽块 AEZ·CMC·PEP·HCH·FNR·Thorp（无 KAT）、
PSBT / Taproot-bech32m（本批只做了 EIP-712）。

## b203 · 路线图挑选项（不改版本号，2026-12-06）

基线核对：两份路线图写于 561 条时期，当前 596 条；XEX / FF3-1 / AEGIS 全家族 /
EtM / biIGE / JOSE / MAYO·CROSS·SNOVA·UOV·MQOM / ECVRF / TupleHash / Falcon /
sntrup761 / BIKE / NTRU / Saber / McEliece 5 组 / FrodoKEM 9 条均已完成，不再重做。

**新增 6 条（596 → 602）**
- `chacha20-djb` 原始版（djb 2008，64 位 counter + 64 位 nonce），与 RFC 7539 的
  `chacha20` 严格区分。google/adiantum 官方 `ChaCha20_16/32.json` **50/50 全过**。
  实现要点：16 字节密钥用 `expand 16-byte k` 常量；offset 是**块索引**不是字节偏移。
- `chacha20poly1305-nonce`：nonce 8 / 12 / 24 可配。12 字节与现有
  `chacha20Poly1305Encrypt` 逐字节一致；24 走 XChaCha20；8 走 djb 布局（非标准，已标注）。
- `wif` / `bip85` / `slip10` / `eip712`：与**独立 Python 裁判**（自实现 BIP32
  hardened CKD、Base58Check、SLIP-0010）逐字节对拍通过。BIP-85 复用 `bip32Derive`
  时注意私钥在 `node.key`（33 字节含前导 0），不是 `n.k`。
- **GCM 单密钥使用次数上限告警**：核对发现 b200 已完整上线（2^32 硬上限 / 2^28 /
  2^24 自定预警 + 持久化 + securityAudit + 清除按钮），本批只补独立回归，不重复实现。

**官方向量锚定但按规矩不接线**（不放假实现）
- ZUC-256：TS 35.247 三组 32 字密钥流 + gmbz 20 字 ×2 与 MAC 标签已取；TS 35.246
  完整算法描述（D 表 / 装填 / 初始化）未取得，不猜。
- SNOW 3G：TS 35.217 官方 Test Set 1–4 已取；TS 35.216 的 MULx / S-box / FSM 未取得。
- **Rabbit**：RFC 4503 A.1 三组 + B.2 中间状态 + Crypto++ 三组全部取到，但内核未通过
  官方对拍（next-state / extract 未收敛），**已撤下注册**，向量留在 testvectors。
- SM9 密钥交换：本地 GmSSL 3.1.1 实测只有 sign / enc / KEM，无 exchange API；
  GM/T 0044.4 官方 KAT 未取得。
- 宽块（AEZ / CMC / PEP / HCH / FNR / Thorp）：AEZ v5 参考 C 存在但 KAT 未取到，
  论文构造无标准向量，按「拿不到官方向量不上线」全部不接线。
- PSBT / Taproot-bech32m：BIP174 / BIP341 文档已取，本批只做了 EIP-712，其余下批。

**验收**：新 `t_b203.js` **34/0**；既有 11 套回归全绿。许可、12 门语言、NOTICE 未受影响。

## 十二门语言与长文六语（不改版本号，2026-12-06）

- 界面多语言由 10 门扩到 **12 门**：新增 `it`（Italiano）、`id`（Bahasa Indonesia）。
  两门都是拉丁字母、无 RTL 布局改动，且不与现有语种重复；`LANGS` 加两项、
  260 个界面键全部补成 12 列，侧边栏语言按钮仍由 `I18N.LANGS` 动态生成。
- **长文扩到六语**：`doc.fmt` / `doc.usage` / `doc.fonts` / `doc.disclaimer`
  补意大利语与印尼语真译（不是机翻、不是占位），连同原有中 / 英 / 西 / 葡共六语。
  日 / 韩 / 法 / 德 / 俄的长文列仍留空，由回退链落到英文。
- **算法说明不机翻**：575 条 `i18n_algo*.js` 增量表仍是 8 列；
  es / pt-BR / it / id 索引越界时由 `I18N.algoInfo` 回退英文列。44 个分片头注释统一改为
  「后加语言越界时回退英文」，不再逐次列举语言代码（上轮写死名单已造成过注释叠加）。
- **修三处测试自身的假红**：`t_splash` / `t_xex` / `t_splash_trigger` 原来靠正则按引号或逗号
  切 T 表数组，译文里一旦含撇号（`dell'`）或逗号就会多切一段。改为 `vm` 真求值语言包。
  真求值后又暴露 `t_splash` 把带引号长度当译文长度、把「就緒」误判为空译文，判据改为
  「trim 后非空」。
- 新增 `testscript/t_i18n_12.js`（35/0），删除 `t_i18n_10.js`：文件名不再写死门数。
  其余十套 i18n / UI 回归的写死 10 全部改为 12，长文六语与后加语言回退逐条钉死。
- README 徽章 `10 Languages` → `12 Languages`，覆盖表更新为十二门 / 六语 / 8 列三层口径。
  算法、596 条、KAT 未改动。

## 十门语言与长文覆盖（不改版本号，2026-12-06）

- 界面多语言由 8 门扩到 **10 门**：新增 `es`（Español）、`pt-BR`（Português (Brasil)）。
  `LANGS` 加两项、主表 260 键全部补成 10 列，侧边栏语言按钮从 `I18N.LANGS` 动态生成，无需改 UI。
- **补长文**：三段 `<details>` 说明、字体署名、免责声明原先是写死在 `index.html` 的中文原文，
  现收进 `doc.fmt` / `doc.usage` / `doc.fonts` / `doc.disclaimer` 四个键，提供中 / 英 / 西 / 葡四语，
  中文原文保留作初始内容（`file://` 下不白屏）。
- **缺译回退改英文**：`t()` / `sec()` / `algoInfo()` 的回退链改为「当前语言 → 英文(en) → 中文(zh-CN)」。
  日 / 韩 / 法 / 德 / 俄的长文列留空，由这条链落到英文，不再是一堵中文墙。
- **算法说明不机翻**：575 条 `i18n_algo*.js` 增量表仍是 8 列；es / pt-BR 索引越界时
  `I18N.algoInfo` 回退英文列。44 个分片头注释统一标注这一口径。
- README 徽章由 8 门改为 10 门，并写明三层覆盖口径；原有 8 门 `side.note` 文案同步。
- 新增 `testscript/t_i18n_10.js`（34/0）：jsdom 真加载页面、切十门语言、断言 es / pt-BR 真渲染、
  长文回退英文、增量表越界回退英文；`t_bundle` 仍 22/0。算法、596 条、KAT 未改动。

## NOTICE 与 LICENSE 基准切换（不改版本号，2026-12-05）

- 补 `NOTICE`：版权归属、第三方/字标归属、`-only` 口径、商业双授权现状、LICENSE 校验方式。
- **许可证附录模板**：`LICENSE` 是 verbatim 官方全文，末尾「How to Apply」附录里
  `either version 3 of the License, or / (at your option) any later version.` 是
  FSF 通用模板示例，不改动、也不构成 `-or-later`；实际 144 个 JS 头部均为
  `version 3` + `AGPL-3.0-only`，**0 处** `any later version`。口径说明写入 `NOTICE`。
- **LICENSE 全文基准**：由 SPDX 规范化文本（34,020 B）切换为
  **FSF 官方 .txt 逐字全文（34,523 B / sha256 `0d96a4ff…cb0`）**。旧基准排版不同，
  会让 `curl -s https://www.gnu.org/licenses/agpl-3.0.txt | diff - LICENSE` 报差异；
  换基准后该命令才真正无差异，可作合规审计硬证据。
- 根 / `dist` / `_stage` / 交付包四处 NOTICE 与 LICENSE 同步；`_verify_license.py`
  的 sha256 锚点、144 头断言、包结构断言全部更新。
- 仅为许可文档与 NOTICE 新增，**算法实现、版本号、KAT 与验收结论一个字节未改**。

## 许可变更：GPL-3.0-only → AGPL-3.0-only（不改版本号，2026-12-05）

- 原创部分许可再改为 **AGPL-3.0-only**（GNU Affero GPL v3），补上 GPLv3 的 SaaS 缺口：
  AGPLv3 §13「Remote Network Interaction」要求修改版经网络提供服务时按该条提供 Corresponding Source。
- 根目录 / dist / _stage / 交付包内 `LICENSE` 统一换成 AGPL-3.0 全文
  （34,523 B，FSF 官方 `agpl-3.0.txt` 逐字副本，sha256 `0d96a4ff…cb0`）。
- `CryptoJS/` **144 个 JS** 头部 SPDX 全部改为 `AGPL-3.0-only`，并补 §13 网络条款提示；
  `bundle-algo.js` 按新源文件重建（138 成员），`luaparse.js` 仍为 MIT 例外、不被重授权。
- README / THIRD_PARTY_NOTICES / 徽章 / 字标与生成脚本的许可声明同步。
- **当前仅 AGPL-3.0-only 单一授权，未提供商业双授权**；后续若开放会另行公告。
- 仅为许可与文档变更，**算法实现、版本号、KAT 与验收结论一个字节未改**。

## 文档 / 许可变更（不改版本号，2026-12-05）

- 原创部分许可由 **MIT** 改为 **GPL-3.0-only**：`LICENSE` 换成 GNU GPL v3 全文
  （35,147 B，与 `/usr/share/common-licenses/GPL-3` 逐字节一致）。
- `CryptoJS/` 下 **144 个 JS** 文件头部统一加 `SPDX-License-Identifier: GPL-3.0-only`；
  唯一例外是第三方 MIT vendor `CryptoJS/luaparse.js`，头部明确标注许可例外、不被重授权。
- `bundle-algo.js` 按新源文件重建（138 个成员），`testscript/t_bundle.js` 仍做逐字节一致性校验。
- README 同步 **596 算法 / 32 类 / v4.1.0+b202**，顶部加 HTML5 / JavaScript 等 shields.io 徽章；
  `THIRD_PARTY_NOTICES.md` 的「整体 MIT 授权」统一改为 GPL-3.0-only 口径。
- 仅为文档与许可标注变更，**算法实现、版本号、KAT 与验收结论一个字节未改**。

## 最近批次

| 批次 | 版本 | 要点 |
|---|---|---|
| b202 | 4.1.0 | **新增 15 个条目，按 `版本规则.md` 升 MINOR**：代码混淆 +3 个大类（9 档），加密算法线主攻 SP 800-185 与 SipHash-128（6 条）。① **代码混淆 / Makefile · jq · sed**：每门 3 档共 9 条，全部沿用 b198 硬规矩——有真解释器（`make` / `jq` / `sed -f`）实跑比 stdout + exit code 才上架，只做切片替换、不重建语法树、识别不出的上下文整段跳过。Makefile 三档（行注释擦除 / `$(NAME)`↔`${NAME}` / 简单赋值↔`define` 块）专门护住 `define..endef` 块内的 `#` 是正文、`$(shell ...)` 不是变量引用、recipe 行（tab 开头）不是赋值；jq 三档（行注释擦除 / `.foo`↔`.["foo"]` / 字符串 `\uXXXX`）护住字符串内的 `#` 与 `.foo`、函数调用与可选字段、含转义的字面量；sed 三档（行注释擦除 / `[X]` 单字符类 / `s/a/b/`→`s|a|b|`）护住 `s#..#..#` 里的 `#`、**`[.]` 绝不能改成 `.`**（会变通配）、区间类 `[a-c]`、模式含 `|` 时不能换分隔符。`crypto_obf_common.js` 的 COMMENT 表补三门行首 `#` 注释语法，`algo_picker.js` 补三个子分类，八语译文片补齐。② **加密算法 / SipHash-128-2-4 · SipHash-128-4-8**：已上线的 SipHash-2-4/4-8 是 64 位输出，这补上 128 位变体。裁判是 veorq/SipHash 官方 `siphash.c` 原样编译（`outlen=16` 分支，4-8 版以 `-DcROUNDS=4 -DdROUNDS=8` 编译），各 64 组 KAT。128 位分支与 64 位有三处不同且漏一处就全错不报错：初始化 `v1^=0xee`、终结 `v2^=0xee`（不是 `0xff`）、输出前 8 字节后 `v1^=0xdd` 再跑 d 轮。JS 侧用 BigInt 精确复刻 64 位运算。③ **加密算法 / TupleHash128·256 + ParallelHash128·256（NIST SP 800-185）**：复用已上线的 `cshake128/256Digest`（0x04）、`shake128/256Digest`（0x1F）、`leftEncode`/`rightEncode`，不重写 Keccak。裁判是 XKCP 官方 `SP800-185.c + KeccakSponge.c + KeccakHash.c + KeccakP-1600-opt64.c` 编译出的生成器：**TupleHash 54 组 + ParallelHash 72 组全 rc=0**，连同 SipHash 共 **254 组逐字节全过**。ParallelHash 的构造是「每块用原始 SHAKE 取 capacityInBytes 字节 → 外层 cSHAKE 串接」（`left_encode(B) ‖ Σ SHAKE(Xi) ‖ right_encode(nBlocks) ‖ right_encode(8L)`）。④ **这一轮自己踩的坑**（都写进验收断言不许退化）：XKCP 生成器第一版用 B=136/168（SHAKE 的 rate）→ 24 组全 `rc=1` 输出全零，读源码才发现**该实现要求 B 为 2 的幂**（标准本身允许任意 B），改 128/256/512 后 72/72；`right_encode(8L)` 是**比特**长度写成 `L` 会全错、空输入 `right_encode(0)=00 01` 不能省；TupleHash **空输入是 0 个元素而非「1 个空元素」**（splitTuple 首版判错，16 组假红）；KAT 的随机元素里出现 `0x7C` 时不能靠 UI 的 `|` 拼接去模拟（导出 `tupleHashElements` 直吃元素数组）；反向注入把 `strToBytes('TupleHash')` 只改一处会假绿（128/256 两条分支各出现一次，改全局才抓到）；sed `cmt` 里 `!/^\s*s#/` 那道保护其实是冗余的（s# 行本就不以 # 开头），注入改成「任意位置 # 都删整行」才致命；边界样本本就是设计成「整段跳过」，一刀切断言「变换必须生效」会误报 7 条，改成显式标注应改写/应跳过两类；i18n 非中文译文带中文条目名触发 CJK 残留判据，改用 ASCII 条目 id 作标签。⑤ **验收**：新增 `t_b202_algo` **158/0**（254 组官方 KAT + 条目接线 + 边界 + 6 处源码级反向注入全抓到）、`t_b202_obf` **66/0**（9 档主样本 + 12 组边界真解释器实跑 + 三条署名头合法性 + 6 处反向注入全抓到）。⑥ **全新解压目录独立复算又抓到 b200 同款版本漂移**：只刷了两处回退快照，`Json/rust_php_obf_kat.json` 的 11 条固化向量头部仍写 `Version4.0.1 b201`（`t_obf_native` 11 FAIL）、`t_obf_extra` 写死 `A.length === 581`（1 FAIL）——两者都在源目录绿单里，只有从交付包全新解压复算才暴露。前者按等长字节替换刷新头部（语义载荷逐字节不变），后者改为从 `算法清单.txt` 动态读 TOTAL，不再每批手改。**边界**：ParallelHash 的 B 必须是 2 的幂（XKCP 实现约束，条目 info 已明写，非法 B 直接报错不静默折算）；SipHash-128 与已上线的 64 位版**不互通**；TupleHash 的 UI 用文本 `|` 分隔元素，因此元素内容本身含 `|` 字节无法从界面表达（官方向量走内部 `tupleHashElements` 精确传元素数组，不受此限）；定制串 S 支持 `hex:` 前缀按字节指定。类别 MINOR：纯新增，未改任何已有条目的输入输出语义。 |
| b201 | 4.0.1 | 按「先看验收链底账、再往交互与组合里挖」继续深挖三条线，各挖出真 bug 并全修。① **加密模式 / AAD 静默失效**（b200 默认开 EtM 后才暴露的陈年假绿）：非 AEAD 模式开 EtM 时 AAD 输入框是显示的，底层 `etmTag` 也确实把 `lp(AAD)` 拼进 MAC 输入，但 `runEncrypt`/`runDecrypt` 写的是 `isAEAD(mode) ? (aad\|param) : ''`，非 AEAD 分支把填入的 AAD 直接丢成空串 —— 往返照样全过，但改 AAD 不影响标签，攻击者可任意替换上下文而认证通过。路线图 A 组当年只做了「显示 AAD 输入框」就标 ✅，传值这步从没做。修成 `: (aad \|\| '')`（不 fallback 到 param，param 是算法参数、语义不同）；加 AAD 输入监听与安全提示「AAD 已参与 EtM 认证」；`etmSplit` 失败信息补「b201 之前填过 AAD 的旧密文请清空 AAD 框」的兼容引导。② **代码混淆 / Perl opaque 列表操作符歧义**（单档就坏，不只是链式）：`print 42,"\\n"` → `print (21 + 21),"\\n"`，Perl 把 `(21+21)` 解析成 print 的整个参数列表，`,"\\n"` 变成独立空上下文表达式不再输出，stdout 从 `42\\n` 静默变 `42`。`t_obf_extra` 104/0 的样本里没有「裸数字 + print 逗号」形态所以一直假绿。给 `numEdits` 加 `guardListOp`（仅 Perl 启用）：数字前是标识符结尾且后面跟逗号 → 整条跳过；列表中间的数字照常改写（实测安全），awk/SQL 覆盖率不变。③ **加密算法验收链 / CBOR·COSE 陈年 ENOENT**（b199 `t_ascon.js` 同款）：RFC 8949 附录 A 与 cose-wg/Examples 向量一直躺在 `ROOT/testvectors/`，`t_cbor.js`/`t_cose.js` 却写死 `__dirname + '/testvectors/'`（= `dist/testscript/testvectors/`，该目录根本不存在），从上线起必 ENOENT，两组官方向量从没跑过。改成 `CB_ROOT` 优先 + `ROOT/testvectors`，解压目录独立复算时加载包内实现与向量；跑通 **CBOR 82/0 + 拒绝类 7/0 + bignum、COSE 54/0**（MAC0 / Encrypt0 / Sign1 / 拒绝类）。④ **验收链健康审计**：全量扫 374 个 `t_*.js`，其中 33+ 个历史一次性诊断脚本读不存在的临时向量（`t_bls*`/`t_bp*`/`t_3diag` 等），`t_diff` 的 126 FAIL 是该历史脚本自身 KEY_MODE/比较口径问题 —— 都不在交付绿单、不进包，不硬改 300 个历史脚本以免扩大改动，此处留底账防止以后又被「全绿」误导。新增 `t_b201_deep` 42/0：mini DOM 真点加密/解密按钮验 AAD 绑定（同 AAD 还原、改一字节被拒、清空被拒）、Perl 5 形态 + 17 组真解释器分层链式、CBOR/COSE 子进程真跑、5 处反向注入全抓到。类别 PATCH：修的是「自洽但错误」的实现（AAD 本就该进 MAC），非有意变更语义，且为旧密文留有明确解密路径；`版本规则.md` 的 MAJOR 判定针对「刻意改变输出语义」，此处不适用。边界：b201 之前填过 AAD 的 EtM 密文需清空 AAD 框再解密（错误信息已引导） |
| b200 | 4.0.0 | **三条线继续深挖，各挖出真 bug 并全修；两条 breaking，按 `版本规则.md` 升 MAJOR**。① **加密算法 / EtM Poly1305 一次性密钥重用**（真密码学漏洞）：`etmTag('poly1305')` 把 `etmDeriveKey(key,'poly1305',32)` 直接当 otk，它只依赖输入密钥与 macName，所有消息共用同一个 r/s —— 两条已知明文的 tag 差即可解出 r 并伪造任意标签，不报错、无从察觉。改为从 (macKey, IV, AAD, CT) 派生消息绑定 otk；解密侧先分离尾部 tag 后手里有同一份 CT/IV/AAD，可精确重现，不增加传输字段。旧版 poly1305 EtM 密文不再兼容（其余四种 MAC 不受影响）。② **加密模式 / EtM 默认引导状态机**（路线图第一节欠了很久的账）：19 个模式里 13 个不带认证，通用 EtM 早实现但使用方不知道要开。现在选中无认证模式默认置 HMAC-SHA-256、AEAD 强制清 none、使用方显式改过则全程尊重（含跨 AEAD 往返保持）；另修两处残留：AEAD↔非AEAD 切换下拉值与实际行为不一致、算法 fallback 走 `setSelectValue` 不触发 change 导致不同步；安全提示明写「密文尾部多 32 字节」，旧版无标签密文解密失败时引导改选「无」。③ **代码混淆 / Shell `ansi` 与 `quote` 跨串错配**：两档用 `/'([允许字符]+)'/g` 裸正则自己找引号配对，在 `printf '%s\n' 'a b' 'c d'` 里把「上串结束引号」与「下串开始引号」之间的空格误当成单引号串改写，直接吃掉参数分隔符（不报错、只输出错）；另外 heredoc 起始行 `<<'EOF'` 定界符没进保护区，被 ansi 改成 `<<$'\x45\x4f\x46'`，quoted heredoc 语义变脆弱。改走 `shContext` 正确配对的 `q1` 区间并新增 `hd` 定界符保护区。④ **顺带抓到 b199 自己的版本漂移**：升 3.4.1 时漏刷两处回退快照与 `rust_php_obf_kat.json` 头部，仍写 `Version3.4.0 b198`，`t_obf_head` 已 4 FAIL 却没进绿单；本批统一到 4.0.0。新增 `t_b200_deep` 55/0：Poly1305 otk 探针（两条消息密钥不同、旧版标签被拒）、13 个无认证模式默认开、CBC+EtM 端到端往返与篡改拒、14 组真解释器组合边界（Shell 嵌套 / Perl `__DATA__` / Tcl 大括号 / Awk 正则 / SQL 字符串注释符 / JS 模板串 / Python f-string / C++ raw string）、6 处反向注入全抓到。**Breaking**：非 AEAD 模式默认输出多 32 字节标签；poly1305 EtM 旧密文解不开。类别 MAJOR |
| b199 | 3.4.1 | 三条线深挖，加密算法线挖出 4 处真 bug 并全修。① **Ascon-128 是缝合变体**：旧条目把「v1.2 的 rate=8/pb=6」和「SP 800-232 的小端字节序/新 IV 0x00000800806C0001」混在一起，对任何官方 KAT 都对不上；官方 v1.2 是【大端】`SETBYTE(b,i)=b<<(56-8i)`、IV=0x80400C0600000000、PAD=0x80<<(56-8i)、DSEP=0x01、finalize 密钥异或在 x1/x2，SP 800-232 才是小端/rate=16/pb=8/新 IV。按官方 ascon-c v1.2 `word.h`/`aead.c` 重写字节序参数化（ld/st/ld64n/st64n/PAD/CLEAR/DSEP/finalize），ascon128 改为真正的 **Ascon-128 v1.2（LWC 提交变体）**，ascon128a 正名为 **Ascon-AEAD128（NIST SP 800-232）**（实现本就对应它）。② **假 KAT**：`testvectors/ascon128_kat.vec` 74 组是拿错误 IV + pb=8 生成的虚构向量，条目 info 却宣称「已通过官方 LWC KAT 74 组」；删除，换 ascon-c v1.2 官方 `LWC_AEAD_KAT_128_128.txt`（1089 组）。③ **验收脚本坏了几批没跑**：`t_ascon.js` 第 9 行读根目录不存在的 `crypto_ascon.js` 必 ENOENT，且重复 push 条目；删掉。④ 改造中自己引入的大端 `ld64` 位权写成小端（byte0 落最低字节）、以及全局替换误把 Hash/XOF/CXOF 的 `st64` 加了未定义 `be` 导致 `ReferenceError`，均由独立 Python 逐行对照官方实现定位。另修 `t_ascon128.js` 的 `flip()` 只改 hex 大小写（A→a 字节不变）造成的恒真假注入。**验收**：官方 1089 组 enc/dec 双向逐字节（t_ascon128 50/0，含 5 处源码级反向注入：rate/pb、IV、字节序、大端 ld64 位权、finalize 位置全被抓）、SP800-232 AEAD128 1089/0、Ascon-Hash256 1025/0、XOF/CXOF 10/0。类别 PATCH（id 不变，name/info 纠偏） |
| b198 | 3.4.0 | 两件事一起收口。**① 深挖修 bug**：先探环境里真解释器（g++ / python3 / node / perl / tclsh / awk / bash，Java 11 单文件源码模式、Python 内置 sqlite3 也可用；javac、ruby、go、rustc、php 仍无），写 `_dig_bugs.js` 用 86 份刁钻边界样本把已有 7 语言各档位过一遍真裁判，挖出 **6 处静默语义破坏**：`split` 档把 UTF-8 中文按 Latin-1 切断（cpp/java/py/js 全中）、JS `str` 档把 UTF-8 字节逐字节转 `\uXXXX` → mojibake、Shell `var`/`brace`/`ansi`/`quote` 不认单引号/heredoc/`\$`/`$'…'`、`noop` 在 heredoc 正文里插 `:` 多输出一行。修法是给 Shell 加四类上下文保护区（heredoc / 单引号 / 双引号与 `$'…'` / 转义 `\$`），给字符串编码档加「非 ASCII 字面量整条跳过」。新增 `t_obf_boundary` 把 **510 组** 边界样本固化成会 FAIL 的正式验收（7 语言分批跑零差异），不再只留诊断脚本。**② 扩语言**：按「没有真解释器就不上架」的规矩，新增 Perl / Tcl / Awk / SQL(SQLite) 四子类各 3 档共 **12 条**，裁判分别 `perl` / `tclsh` / `awk -f` / Python 内置 sqlite3（真 SQLite 引擎）实跑 stdout + exit code；新引擎独立文件 `CryptoJS/crypto_obf_extra.js`，i18n 片 `Multilingual/i18n_algo_obf_b198.js` 的 zh-CN 由运行期 ALGOS 机械导出。新增 `t_obf_extra` 104/0：4 语言 × 3 档 × 边界样本（UTF-8 中文、插值串、大括号块、正则、`$#`、POD、`__DATA__`、转义单引号、已有 `0x`/`CAST`、shebang）、B 段专钉「变换真的生效」（防恒等变换假绿）、5 处反向注入全抓到。569→581，代码混淆 **15 子类 83 档**，类别 MINOR |
| b197 | 3.3.5 | 依第三方对 v3.3.4 产物「7/10 不抬」的评测做唯一可拿回的 1 分：把 `game:GetService(X)[Y]:Kick(Z)` 里仍裸着的冒号方法名 `Kick` / `GetService` 也卷进加密。`obj:Name(args) ≡ obj.Name(obj, args)`，用 `(function(_s) return _s[<加密"Name">](_s, args) end)(RECV)` 让接收者只求值一次、self 显式传入；AST 只取 range，正文仍按位置切片，不重建语法树。仅 `xor` / `ultra` 开（这两档有可复用的解密器；armor 单档只有明文池，硬开反而会露出 `[[Kick]]`）。方法名在 render 之后入池，V / Q 自动覆盖新条目，删 error 篡改仍解坏。新增 `t_luaobf_method` 44/0：三层链式 `Kick`/`GetService` 明文消失、正常+Delta 双跑语义等价、self 依赖样本=17、接收者只求值一次=107、4 处反向注入全抓到。边界如实（b199 补）：Ascon-128 v1.2 与 SP 800-232 AEAD128 不互通，解密必须选对条目；`game` 全局名仍明文（Roblox 里不是 `_G` 成员，改写会坏）；表构造里的同名 key 与函数声明侧的 `:Name` 仍明文（结构限制）；评测另两分（零外部锚需服务端、阵地分纯客户端）属天花板，不冒充已补。条目不增不减，类别 PATCH |
| b196 | 3.3.4 | 按指定的新署名格式改所有代码混淆产物头部：第一行 `--- Laevatain_sky's Cryptography ToolBox(LsCT) <档位>算法混淆`（去掉 b180 起沿用的尾随空格），第二行 `--- By LsCT(Version<版本> <批次>) Laevatain(Owner)`（替代 `--- By Laevatain`）。版本取 `version.js` 的 `window.APP_VERSION`（由 `_ver.js` 从 VERSION 单一真源生成），独立测试 VM 未加载 version.js 时走发布期回退快照，新增 `t_obf_head` 把回退值与 VERSION 文件钉死。三处头部生成（Lua core / 通用 common / WASM 自定义段）统一；9 个测试脚本的头部断言全量更新；`Json/rust_php_obf_kat.json` 仅机械替换署名两行，语义载荷与 b192 rustc/php-wasm 向量逐字节不变；WASM 段查找改支持多字节 LEB（新签名变长后 bodyLen>127）。条目不增不减，类别 PATCH |
| b195 | 3.3.3 | 依据粘贴的原文（字符串内为真实换行）继续修：① core 导出 `normalizeBareNewlines`，短字符串里的裸 CR/LF 转成等值 `\013`/`\010`，字节不变但 luaparse 不再报 unfinished string，平坦化不再静默回退；② `CFG.xor` 补 `pool+selfcheck`，链式 Flat→XOR→Armor 里每层 XOR 都把校验量焊进自己的密钥流，删掉 `error` 后篡改仍解坏；③ 新增全局 `streamOff`，不同字符串不再复用同一段掩码（评测点名的「密钥流白送」），密钥去固定 0x66 常量；④ Luau/Delta 护栏：不硬引用 debug、不依赖 loadstring/load、无 goto/label、160+ 顶层 local 触发安全回退，回退时产物第三行写 ASCII 标记（`l2b` 会截断中文，故不用中文）；⑤ 验收脚本补 fengari `lua_close` 与输出洪泛护栏，修掉反向注入把 H 段拖到 OOM 的既有隐患。新增 `t_luaobf_delta` 77/0（三层链式实跑、Delta 模拟环境、5 处反向注入），`t_luaobf_adv` 416/0、`t_luaobf_hard` 107/0。条目不增不减，类别 PATCH。边界：静态读者仍可重算解密（混淆不是加密，密钥与解密器都在文件里）；条目说明未改以免八语译文漂移，本批行为以本文件为准 |
| b194 | 3.3.2 | 依第三方对 LsCT「Flat+XOR+Armor」927 字节产物的逐字节评测继续加固：① 反调试保留恒假外观的同时新增运行时状态谓词 + pcall 真查 `debug.gethook`；② 常量池校验和改为全字节累加，派生量 Q 同时喂给 XOR 解密密钥与池索引，删掉 `error("LsCT")` 后篡改密文仍解成乱码/结构崩坏；③ XOR 密文块加 2 字节可打印 ASCII 填充，长度不再等于明文，`.` 字段名也卷进加密（`:` 方法名按语义保持明文）；④ 平坦化插入无副作用 NOP 状态，单语句样本也有 ≥3 个 case 的真分派；⑤ 长括号字符串只放行可打印 ASCII，含 0x80/0x9B/0xD5/0xFD 的样本按 UTF-8 打开再保存不自爆。新增 `t_luaobf_hard` 主检查 92/0（20 档 fengari 实跑 + 5 处反向注入），`t_luaobf_adv` 414/0 保持。条目不增不减，类别 PATCH |
| b193 | 3.3.1 | 依第三方对 flatten+xor 产物的逆向分析修 4 个弱点：解密器/重命名结果不再用 _LsCT_*、_L<数字>、_LsV<数字> 固定模式（确定性随机短名）；恒假死代码逐分支换模板/常数/分支体；local 函数定义提到分派循环之外（抗 luadec）。非 local 表方法不提升（依赖前置赋值），由 fengari 实跑抓到并修正。t_luaobf_adv 414/0，含 17 处反向验证；t_luaobf 165/0。条目不增不减，类别 PATCH |
| b192 | v3.3.0 | Rust/PHP 六档以 rustc 1.100.0 + php-wasm 8.3 固化真裁判上架；WASM 补 swap/pad 两档；jsdom 段依赖固化，PASS 22/0 不再 SKIP |
| b191 | 3.2.0 | 按算法路线图 F 组挑简单项：MD2（★，历史教学，标注已破）、RIPEMD-128/256/320、SipHash-4-8。全部由官方源码机械转译、不手抄常量：RIPEMD 的 578 条 Subround 从 Crypto++ ripemd.cpp 展开，MD2 的 256 字节 S 盒取自 pycryptodome src/MD2.c。裁判链独立：Crypto++ ripemd.cpp 编译 shim（RIPEMD-160 与 pycryptodome 全组交叉）、pycryptodome MD2 + RFC 1319 七组、veorq siphash.c 以 4/8 轮编译（2-4 版先与官方 vectors.h 自校 64/64）。t_hash_legacy 57/0，含 62 字节 padding 边界与三处反向注入。556→561，类别 MINOR |
| b190 | 3.1.0 | 继续代码混淆线：WASM 3 档挂回（Node WebAssembly.instantiate 为独立裁判；二进制无文本首行，两行署名写入 lsct 自定义段，登记为格式豁免）；Shell 新增 Quote / Arith / Brace 三档（bash 实跑 stdout+退出码）。Rust / PHP 6 档保持不注册且不再反复，待编译器。549+1(运行期补正 ascon128)→556 |
| b189 | 3.0.0 | 撤下 b188 中 9 个未达标条目（Rust/PHP 无独立编译裁判；WASM 二进制无法满足首行署名），引擎与验收代码留源待补；558→549。类别 MAJOR（删除已发布条目） |
| b188 | 2.50.0 | 代码混淆 54 档显示名改为「英文简称 + 中文」（id / info 不动）；新增 WASM / Rust / PHP / Shell 四子类各 3 档，546→558 |
| b187 | 2.49.0 | 按检索到的公开混淆技术清单补 16 档：算术表达式替换、字符串拆分、动态导入、字符串数组池、点号属性改写、标签大小写扰动、十六进制实体、calc() 等价式、选择器 Unicode 转义、表长度编码、垃圾块注入；530→546 |
| b186 | 2.48.0 | 新增 C++ / Java / Python / JS / HTML / CSS 六种子分类共 20 档；文件输出通道按 `<lang>-obf-` 查引擎，署名按语言注释语法适配；510→530 |
| b185 | 2.47.0 | 代码混淆按语言分子类（新增「Lua 混淆」层），18 档条目名去掉 `Lua 混淆 · ` 前缀；按钮显示到语言层级 |
| b184 | 2.46.0 | 交付包移除 `testscript/`；变更记录精简；压缩改为原子产出，超时不再留半截包 |
| b183 | 2.45.0 | Lua 混淆 +5 档（onion / chain / nibble / affine / reader），共 18 档，505→510 |
| b182 | 2.44.0 | +3 档（vm / env / mark），502→505 |
| b181 | 2.43.0 | +7 档（xor / mba / flatten / fsm / scope / armor / ultra）+ luaparse，495→502 |
| b180 | 2.42.0 | Lua 混淆三档 + 文件输出通道 + 两行 LsCT 署名，492→495 |
| b179 | 2.41.0 | MAYO 1/2/3/5 × keygen/sign/verify 共 12 条上线，483→492 |
| b176 | 2.38.0 | QR-UOV 接线，477→480 |
| b173–b175 | 2.35–2.37 | CROSS、SNOVA、QR-UOV 裁判与移植依次落地 |
| b159–b172 | 2.22–2.34 | GG18 九条 Π 证明、MQOM 全链、UOV、CROSS 前期、sntrup761 官方差分裁判 |
| b157–b158 | 2.20–2.21 | ECVRF 接线、bundle 化（132→12 脚本）、hex 编解码提速 |

更早批次（对称 / 分组 / 哈希 / 后量子 KEM 与签名 / 加密模式）不再逐条列出。

## 算法线现状

- **多变量签名**：MAYO、MQOM、UOV、QR-UOV、CROSS、SNOVA 六条齐
- **GG18 / CGGMP 零知识**：Π^enc、Π^log、Π^aff-g、Π^aff-g\*、Π^fac、Π^enc-elg、Π^dec、Π^mod、Π^elog
- **代码混淆**：15 个子分类共 83 档（Lua 20 + C++ 5 / Java 5 / Python 7 / JS 7 / HTML 5 / CSS 5 / Shell 6 / WASM 5 / Rust 3 / PHP 3 / **Perl 3 / Tcl 3 / Awk 3 / SQL 3**，b198 新增后四门），统一走文件输出 + 两行署名（b196 起首行无尾随空格、第二行 `By LsCT(Version<版本> <批次>) Laevatain(Owner)`）；载荷编码不提供机密性。b198 起 510 组边界样本由 `t_obf_boundary` 固化，7 语言真解释器逐组比 stdout + exit code
- **混淆未覆盖（b197 更新）**：调用侧的 `:Name` 已用 IIFE + 显式 self 隐藏；但表构造里的同名 key、函数声明侧的 `:Name`、以及 `game` 全局名仍是明文——前两者是结构限制，后者在 Roblox 里不是 `_G` 成员、改写会破坏语义，均不冒充「已隐藏整条调用链」
- **裁判（b192 补齐）**：Rust 3 / PHP 3 档由 rustc 1.100.0 与 php-wasm 8.3 实跑产出固化向量（Json/rust_php_obf_kat.json，t_obf_native 逐字节比对），WASM 5 档一律 WebAssembly.instantiate 实跑；二进制无文本首行，两行署名写入 lsct 自定义段，登记格式豁免
- **哈希（F 组，b191 补）**：MD2、RIPEMD-128/256/320、SipHash-4-8 已上线；复核确认 K12 / KT128 / KT256、cSHAKE、Salsa20-12/8 早已在册，不再列为待办
- **加密模式**：含 XEX（单密钥、无密文窃取，教学用；磁盘加密请用 XTS）

## 已知边界

- `t_bundle` 的 jsdom 段自 b192 起真加载 PASS 22/0（依赖固化 + 三级回退），不再 SKIP
- 沙箱无浏览器，文件保存对话框与真机首屏耗时未验证
- 字体 HONOR Sans 27MB 原样随包（协议禁止裁剪），后台加载
- 测试脚本自 b184 起**不随交付包发出**，留在源目录供本地复算
- 交付包中文文件名自 b189 起带 UTF-8 标志，Python 解压不再乱码

## 交付包构成

`index.html` / `style.css` / `fonts.css` / `version.js` / `VERSION` / `version.md` /
`算法清单.txt` / `版本规则.md` / `README.md` / `CHANGELOG.md` / LICENSE 与第三方声明，
加 `CryptoJS/`、`UI/`、`Multilingual/`、`Json/`、`fonts/`、`testvectors/`、`build/` 七个目录。

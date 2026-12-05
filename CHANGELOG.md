# 变更记录

当前：**v4.1.0+b202** · 596 算法 · 新增 Makefile/jq/sed 三个混淆大类（9 档）；加密线主攻 SP 800-185 与 SipHash-128（6 条，254 组官方 KAT）

> 本文件只留「每批一行要点 + 现状 + 边界」。验收明细在各测试脚本头部，
> 踩坑复盘不再逐批堆在这里。交付包 md5 与文件数以交付卡片为准。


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
  AGPLv3 §13「Remote Network Interaction」要求修改版经网络提供服务时向用户提供 Corresponding Source。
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
| b201 | 4.0.1 | 按「先看验收链底账、再往交互与组合里挖」继续深挖三条线，各挖出真 bug 并全修。① **加密模式 / AAD 静默失效**（b200 默认开 EtM 后才暴露的陈年假绿）：非 AEAD 模式开 EtM 时 AAD 输入框是显示的，底层 `etmTag` 也确实把 `lp(AAD)` 拼进 MAC 输入，但 `runEncrypt`/`runDecrypt` 写的是 `isAEAD(mode) ? (aad\|param) : ''`，非 AEAD 分支把用户填的 AAD 直接丢成空串 —— 往返照样全过，但改 AAD 不影响标签，攻击者可任意替换上下文而认证通过。路线图 A 组当年只做了「显示 AAD 输入框」就标 ✅，传值这步从没做。修成 `: (aad \|\| '')`（不 fallback 到 param，param 是算法参数、语义不同）；加 AAD 输入监听与安全提示「AAD 已参与 EtM 认证」；`etmSplit` 失败信息补「b201 之前填过 AAD 的旧密文请清空 AAD 框」的兼容引导。② **代码混淆 / Perl opaque 列表操作符歧义**（单档就坏，不只是链式）：`print 42,"\\n"` → `print (21 + 21),"\\n"`，Perl 把 `(21+21)` 解析成 print 的整个参数列表，`,"\\n"` 变成独立空上下文表达式不再输出，stdout 从 `42\\n` 静默变 `42`。`t_obf_extra` 104/0 的样本里没有「裸数字 + print 逗号」形态所以一直假绿。给 `numEdits` 加 `guardListOp`（仅 Perl 启用）：数字前是标识符结尾且后面跟逗号 → 整条跳过；列表中间的数字照常改写（实测安全），awk/SQL 覆盖率不变。③ **加密算法验收链 / CBOR·COSE 陈年 ENOENT**（b199 `t_ascon.js` 同款）：RFC 8949 附录 A 与 cose-wg/Examples 向量一直躺在 `ROOT/testvectors/`，`t_cbor.js`/`t_cose.js` 却写死 `__dirname + '/testvectors/'`（= `dist/testscript/testvectors/`，该目录根本不存在），从上线起必 ENOENT，两组官方向量从没跑过。改成 `CB_ROOT` 优先 + `ROOT/testvectors`，解压目录独立复算时加载包内实现与向量；跑通 **CBOR 82/0 + 拒绝类 7/0 + bignum、COSE 54/0**（MAC0 / Encrypt0 / Sign1 / 拒绝类）。④ **验收链健康审计**：全量扫 374 个 `t_*.js`，其中 33+ 个历史一次性诊断脚本读不存在的临时向量（`t_bls*`/`t_bp*`/`t_3diag` 等），`t_diff` 的 126 FAIL 是该历史脚本自身 KEY_MODE/比较口径问题 —— 都不在交付绿单、不进包，不硬改 300 个历史脚本以免扩大改动，此处留底账防止以后又被「全绿」误导。新增 `t_b201_deep` 42/0：mini DOM 真点加密/解密按钮验 AAD 绑定（同 AAD 还原、改一字节被拒、清空被拒）、Perl 5 形态 + 17 组真解释器分层链式、CBOR/COSE 子进程真跑、5 处反向注入全抓到。类别 PATCH：修的是「自洽但错误」的实现（AAD 本就该进 MAC），非有意变更语义，且为旧密文留有明确解密路径；`版本规则.md` 的 MAJOR 判定针对「刻意改变输出语义」，此处不适用。边界：b201 之前填过 AAD 的 EtM 密文需清空 AAD 框再解密（错误信息已引导） |
| b200 | 4.0.0 | **三条线继续深挖，各挖出真 bug 并全修；两条 breaking，按 `版本规则.md` 升 MAJOR**。① **加密算法 / EtM Poly1305 一次性密钥重用**（真密码学漏洞）：`etmTag('poly1305')` 把 `etmDeriveKey(key,'poly1305',32)` 直接当 otk，它只依赖用户密钥与 macName，所有消息共用同一个 r/s —— 两条已知明文的 tag 差即可解出 r 并伪造任意标签，不报错、无从察觉。改为从 (macKey, IV, AAD, CT) 派生消息绑定 otk；解密侧先分离尾部 tag 后手里有同一份 CT/IV/AAD，可精确重现，不增加传输字段。旧版 poly1305 EtM 密文不再兼容（其余四种 MAC 不受影响）。② **加密模式 / EtM 默认引导状态机**（路线图第一节欠了很久的账）：19 个模式里 13 个不带认证，通用 EtM 早实现但用户不知道要开。现在选中无认证模式默认置 HMAC-SHA-256、AEAD 强制清 none、用户显式改过则全程尊重（含跨 AEAD 往返保持）；另修两处残留：AEAD↔非AEAD 切换下拉值与实际行为不一致、算法 fallback 走 `setSelectValue` 不触发 change 导致不同步；安全提示明写「密文尾部多 32 字节」，旧版无标签密文解密失败时引导改选「无」。③ **代码混淆 / Shell `ansi` 与 `quote` 跨串错配**：两档用 `/'([允许字符]+)'/g` 裸正则自己找引号配对，在 `printf '%s\n' 'a b' 'c d'` 里把「上串结束引号」与「下串开始引号」之间的空格误当成单引号串改写，直接吃掉参数分隔符（不报错、只输出错）；另外 heredoc 起始行 `<<'EOF'` 定界符没进保护区，被 ansi 改成 `<<$'\x45\x4f\x46'`，quoted heredoc 语义变脆弱。改走 `shContext` 正确配对的 `q1` 区间并新增 `hd` 定界符保护区。④ **顺带抓到 b199 自己的版本漂移**：升 3.4.1 时漏刷两处回退快照与 `rust_php_obf_kat.json` 头部，仍写 `Version3.4.0 b198`，`t_obf_head` 已 4 FAIL 却没进绿单；本批统一到 4.0.0。新增 `t_b200_deep` 55/0：Poly1305 otk 探针（两条消息密钥不同、旧版标签被拒）、13 个无认证模式默认开、CBC+EtM 端到端往返与篡改拒、14 组真解释器组合边界（Shell 嵌套 / Perl `__DATA__` / Tcl 大括号 / Awk 正则 / SQL 字符串注释符 / JS 模板串 / Python f-string / C++ raw string）、6 处反向注入全抓到。**Breaking**：非 AEAD 模式默认输出多 32 字节标签；poly1305 EtM 旧密文解不开。类别 MAJOR |
| b199 | 3.4.1 | 三条线深挖，加密算法线挖出 4 处真 bug 并全修。① **Ascon-128 是缝合变体**：旧条目把「v1.2 的 rate=8/pb=6」和「SP 800-232 的小端字节序/新 IV 0x00000800806C0001」混在一起，对任何官方 KAT 都对不上；官方 v1.2 是【大端】`SETBYTE(b,i)=b<<(56-8i)`、IV=0x80400C0600000000、PAD=0x80<<(56-8i)、DSEP=0x01、finalize 密钥异或在 x1/x2，SP 800-232 才是小端/rate=16/pb=8/新 IV。按官方 ascon-c v1.2 `word.h`/`aead.c` 重写字节序参数化（ld/st/ld64n/st64n/PAD/CLEAR/DSEP/finalize），ascon128 改为真正的 **Ascon-128 v1.2（LWC 提交变体）**，ascon128a 正名为 **Ascon-AEAD128（NIST SP 800-232）**（实现本就对应它）。② **假 KAT**：`testvectors/ascon128_kat.vec` 74 组是拿错误 IV + pb=8 生成的虚构向量，条目 info 却宣称「已通过官方 LWC KAT 74 组」；删除，换 ascon-c v1.2 官方 `LWC_AEAD_KAT_128_128.txt`（1089 组）。③ **验收脚本坏了几批没跑**：`t_ascon.js` 第 9 行读根目录不存在的 `crypto_ascon.js` 必 ENOENT，且重复 push 条目；删掉。④ 改造中自己引入的大端 `ld64` 位权写成小端（byte0 落最低字节）、以及全局替换误把 Hash/XOF/CXOF 的 `st64` 加了未定义 `be` 导致 `ReferenceError`，均由独立 Python 逐行对照官方实现定位。另修 `t_ascon128.js` 的 `flip()` 只改 hex 大小写（A→a 字节不变）造成的恒真假注入。**验收**：官方 1089 组 enc/dec 双向逐字节（t_ascon128 50/0，含 5 处源码级反向注入：rate/pb、IV、字节序、大端 ld64 位权、finalize 位置全被抓）、SP800-232 AEAD128 1089/0、Ascon-Hash256 1025/0、XOF/CXOF 10/0。类别 PATCH（id 不变，name/info 纠偏） |
| b198 | 3.4.0 | 两件事一起收口。**① 深挖修 bug**：先探环境里真解释器（g++ / python3 / node / perl / tclsh / awk / bash，Java 11 单文件源码模式、Python 内置 sqlite3 也可用；javac、ruby、go、rustc、php 仍无），写 `_dig_bugs.js` 用 86 份刁钻边界样本把已有 7 语言各档位过一遍真裁判，挖出 **6 处静默语义破坏**：`split` 档把 UTF-8 中文按 Latin-1 切断（cpp/java/py/js 全中）、JS `str` 档把 UTF-8 字节逐字节转 `\uXXXX` → mojibake、Shell `var`/`brace`/`ansi`/`quote` 不认单引号/heredoc/`\$`/`$'…'`、`noop` 在 heredoc 正文里插 `:` 多输出一行。修法是给 Shell 加四类上下文保护区（heredoc / 单引号 / 双引号与 `$'…'` / 转义 `\$`），给字符串编码档加「非 ASCII 字面量整条跳过」。新增 `t_obf_boundary` 把 **510 组** 边界样本固化成会 FAIL 的正式验收（7 语言分批跑零差异），不再只留诊断脚本。**② 扩语言**：按「没有真解释器就不上架」的规矩，新增 Perl / Tcl / Awk / SQL(SQLite) 四子类各 3 档共 **12 条**，裁判分别 `perl` / `tclsh` / `awk -f` / Python 内置 sqlite3（真 SQLite 引擎）实跑 stdout + exit code；新引擎独立文件 `CryptoJS/crypto_obf_extra.js`，i18n 片 `Multilingual/i18n_algo_obf_b198.js` 的 zh-CN 由运行期 ALGOS 机械导出。新增 `t_obf_extra` 104/0：4 语言 × 3 档 × 边界样本（UTF-8 中文、插值串、大括号块、正则、`$#`、POD、`__DATA__`、转义单引号、已有 `0x`/`CAST`、shebang）、B 段专钉「变换真的生效」（防恒等变换假绿）、5 处反向注入全抓到。569→581，代码混淆 **15 子类 83 档**，类别 MINOR |
| b197 | 3.3.5 | 依第三方对 v3.3.4 产物「7/10 不抬」的评测做唯一可拿回的 1 分：把 `game:GetService(X)[Y]:Kick(Z)` 里仍裸着的冒号方法名 `Kick` / `GetService` 也卷进加密。`obj:Name(args) ≡ obj.Name(obj, args)`，用 `(function(_s) return _s[<加密"Name">](_s, args) end)(RECV)` 让接收者只求值一次、self 显式传入；AST 只取 range，正文仍按位置切片，不重建语法树。仅 `xor` / `ultra` 开（这两档有可复用的解密器；armor 单档只有明文池，硬开反而会露出 `[[Kick]]`）。方法名在 render 之后入池，V / Q 自动覆盖新条目，删 error 篡改仍解坏。新增 `t_luaobf_method` 44/0：三层链式 `Kick`/`GetService` 明文消失、正常+Delta 双跑语义等价、self 依赖样本=17、接收者只求值一次=107、4 处反向注入全抓到。边界如实（b199 补）：Ascon-128 v1.2 与 SP 800-232 AEAD128 不互通，解密必须选对条目；`game` 全局名仍明文（Roblox 里不是 `_G` 成员，改写会坏）；表构造里的同名 key 与函数声明侧的 `:Name` 仍明文（结构限制）；评测另两分（零外部锚需服务端、阵地分纯客户端）属天花板，不冒充已补。条目不增不减，类别 PATCH |
| b196 | 3.3.4 | 按用户指定的新署名格式改所有代码混淆产物头部：第一行 `--- Laevatain_sky's Cryptography ToolBox(LsCT) <档位>算法混淆`（去掉 b180 起沿用的尾随空格），第二行 `--- By LsCT(Version<版本> <批次>) Laevatain(Owner)`（替代 `--- By Laevatain`）。版本取 `version.js` 的 `window.APP_VERSION`（由 `_ver.js` 从 VERSION 单一真源生成），独立测试 VM 未加载 version.js 时走发布期回退快照，新增 `t_obf_head` 把回退值与 VERSION 文件钉死。三处头部生成（Lua core / 通用 common / WASM 自定义段）统一；9 个测试脚本的头部断言全量更新；`Json/rust_php_obf_kat.json` 仅机械替换署名两行，语义载荷与 b192 rustc/php-wasm 向量逐字节不变；WASM 段查找改支持多字节 LEB（新签名变长后 bodyLen>127）。条目不增不减，类别 PATCH |
| b195 | 3.3.3 | 依用户用 Delta 客户端粘贴的原文（字符串内为真实换行）继续修：① core 导出 `normalizeBareNewlines`，短字符串里的裸 CR/LF 转成等值 `\013`/`\010`，字节不变但 luaparse 不再报 unfinished string，平坦化不再静默回退；② `CFG.xor` 补 `pool+selfcheck`，链式 Flat→XOR→Armor 里每层 XOR 都把校验量焊进自己的密钥流，删掉 `error` 后篡改仍解坏；③ 新增全局 `streamOff`，不同字符串不再复用同一段掩码（评测点名的「密钥流白送」），密钥去固定 0x66 常量；④ Luau/Delta 护栏：不硬引用 debug、不依赖 loadstring/load、无 goto/label、160+ 顶层 local 触发安全回退，回退时产物第三行写 ASCII 标记（`l2b` 会截断中文，故不用中文）；⑤ 验收脚本补 fengari `lua_close` 与输出洪泛护栏，修掉反向注入把 H 段拖到 OOM 的既有隐患。新增 `t_luaobf_delta` 77/0（三层链式实跑、Delta 模拟环境、5 处反向注入），`t_luaobf_adv` 416/0、`t_luaobf_hard` 107/0。条目不增不减，类别 PATCH。边界：静态读者仍可重算解密（混淆不是加密，密钥与解密器都在文件里）；条目说明未改以免八语译文漂移，本批行为以本文件为准 |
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

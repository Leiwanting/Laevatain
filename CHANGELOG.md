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

# b217 · README 改行内互链切换 + 重命名（2026-12-07，623 条不变）

- 需求是 GitHub 仓库里那种 `English | 简体中文` **行内语言互链**，不是 b216 做的
  12 门按钮查看页。按截图落地：
  * 徽章块下方加一条 `---` 分割线，紧接一行语言互链；当前语言加粗且不带链接，
    其余三个可点。四份 md 各自一份，点了就跳到对应文件，无需 JS、无需额外页面。
  * **删掉 `README.html`**，也删掉 `README.en.md` / `README.ja.md` / `README.ko.md`。
  * 文件名按给定格式：`README.md` = **English（默认）**，
    `README_zh-CN.md` / `README_ja-JP.md` / `README_ko-KR.md`。
  * 四语正文、章节数、623 口径、许可与威胁模型段落全部保留，只动文件组织与顶部切换。
- 顺手清掉 b216 生成脚本反复 prepend 导致中文版顶部**重复 3 条**旧切换条的 bug。
- `_pack.sh` 改为只收 `README*.md`；旧生成脚本已删，避免误跑把结构退回 b216。
- **主界面 `index.html` / bundle / ALGOS 一个字节没动**。
- 验收脚本 `t_readme_i18n.js` 重写：钉住「徽章 → 分割线 → 行内互链」顺序、
  README.md 必须是英文、四个新文件名、旧名与 README.html 残留 0。
- 按 `版本规则.md` 走 PATCH：`4.2.3 → 4.2.4`，批次 `b216 → b217`，`v4.2.4+b217`；
  VERSION / version.js / version.md / 四语 README 版本行与徽章 /
  两处署名回退快照 / 路线图口径全部同步。

# b216 · README 四语 + 离线语言切换页（2026-12-07，623 条不变）

- 需求：README 补英文、日文，第三门由我选；并且「可以切换语言」。
  * 新增 `README.en.md` / `README.ja.md` / `README.ko.md`（第三门选**韩文**：界面 12 门里
    日 / 韩的长文一直回退英文，点名补日文，顺手把韩文也补上，东亚两门成对；
    法 / 德 / 俄留后续）。全部**真译**，不机翻：许可变更、威胁模型、徽章说明、
    反混淆参数、自定义变量名逐节对应，代码 / 路径 / 标准编号 / 算法名原样保留。
  * 四份 md 顶部各有一行互链切换条；`README.html` 是离线查看页，用**界面同款 12 门按钮**
    切换，无译文的 8 门按项目回退链显示英文并提示，语言选择存 `localStorage`。
  * `README.html` 零外链：shields.io 徽章换成 CSS 文字标签，正文里的徽章 URL 只是
    `<pre>` 代码块文本，不加载；`file://` 直接打开可用，不依赖 CDN / TS / WASM。
  * i18n 覆盖表补「README 文档：中简 / 英 / 日 / 韩四语」一行，不把缺译当已译。
- `_pack.sh` 原来只 `cp README.md`，新增文件不会进包 → 改为收 `README*.md` + `README.html`。
- **主界面 `index.html` / bundle / ALGOS 一个字节没动**，不在工具页面里塞长文档。
- 新增 `testscript/t_readme_i18n.js` 验收（四语章节数、版本一致、切换条互链、
  查看页 12 门按钮与零外链）。按 `版本规则.md` 走 PATCH：`4.2.2 → 4.2.3`，
  批次 `b215 → b216`，`v4.2.3+b216`；VERSION / version.js / version.md /
  README 四语版本行与徽章 / 两处署名回退快照 / 路线图口径全部同步。

# b215 · 解密只吐一个 end（2026-12-07，623 条不变）

- 复现：把一段 XOR 字符串混淆产物点「解密」，输出框只有一个 `end`，
  状态却显示「解密完成」。根因两处：
  * 自校验循环是**单行嵌套 for**（`local _z7nb=0 for i=…do … for j=…do … end end`），
    剥解码器的正则 `[\s\S]*?end\s*` 非贪婪只吃到内层 `end`，外层 `end` 残留；
  * XOR 层把解出的明文**只通过末尾调用点替换写回**，所贴的这段产物缺最后一行
    调用，载荷没地方放回，解码器又被删光 → 净剩那个孤立 `end`。
- 修法：自校验循环改按整行删除；`runtimeLayers` 回传已解出的载荷；主流程在
  输出只剩孤立关键字时直接交出载荷，并附一行「产物不完整」提示（仅异常时出现，
  不填 report 也能看到），不再静默吐 `end`。完整产物也不再带多余 `end` 行。
- 新增 `t_b215.js` 钉住这段真实输入（残缺 / 完整两种）与正常引擎产物。
- 版本按 `版本规则.md` 走 PATCH：`4.2.1 → 4.2.2`，批次 `b214 → b215`，
  `v4.2.2+b215`；VERSION / version.js / version.md / README 徽章 /
  两处署名回退快照 / 路线图口径全部同步。

# b214 · 解密按钮直通还原 + 说明瘦身（2026-12-06，623 条不变）

- 检出：混淆档点「解密」报「只有加密操作」，得跳到单独的「反混淆」条目；
  而那个条目说明糊了一整屏。**两处都改**：
  * 在 `crypto_obf_custom.js` 的 `reg` 包装里给所有 `-obf-` 条目补 `dec`，
    惰性调用 `DEOBF.run`，不填参数自动识别档位与运行期参数，点「解密」直接还原；
  * 反混淆条目的 `info` 从 25 行压到 3 行；删掉 b213 往每个混淆档 `info`
    追加的「【自定义变量名】」段落；参数说明统一挪到 README「反混淆参数」。
- `deobf` 条目保留（给需要 `report=1` / 手动参数的人），但正常点解密不再需要它。
- 版本按 `版本规则.md` 走 PATCH（修复不生效的按钮）：`4.2.0 → 4.2.1`，
  批次 `b213 → b214`，`v4.2.1+b214`；VERSION / version.js / version.md /
  README 徽章 / 两处署名回退快照 / 两份路线图口径全部同步。

# b213 · 版本元数据修正（补齐 b203–b213 期间漏掉的版本递增）

- **检出的真问题**：包内容一直是新的（623 条、自定义变量名、反混淆运行期层
  都在），但 UI 仍显示「v4.1.0 / b202 / 批次 202」。查证：
  * `dist/VERSION`（唯一真源）停在 `4.1.0 / b202 / 2026-11-23`；
  * `version.js` 由它生成，故 `window.APP_VERSION.full = "v4.1.0+b202"`、`batch: 202`；
  * `version.md` 是 596 条时期生成的，还写着「算法条目总数 596」「当前批次 b202」
    与 2026-11-23 的生成时间；
  * README 徽章 `Version-4.1.0--b202`、版本行 `4.1.0 / b202`（2026-11-23）；
  * `crypto_luaobf.js` / `crypto_obf_common.js` 的回退快照写死
    `'Version4.1.0 b202'`——`版本规则.md` 明令「禁止在 index.html 或任何其他文件
    里写死版本号」，这两处属于 b196 为独立测试 VM 留的历史快照，需随真源同步。
- 之前每轮把「版本仍 4.1.0+b202 不改号」当作如实边界写进交付说明，**是错的**：
  b203–b213 的 CHANGELOG 一直在用批次号记录，但 VERSION / version.js / version.md /
  README / 核验脚本都没跟着递增，工作区两份路线图还写着「版本号 4.1.0+b202 不改」。
- 按 `版本规则.md`（唯一权威定义）：b202（596 条）→ b213（623 条）净增 **27 条算法**
  并新增功能入口（反混淆、运行期层参数化还原、自定义变量名、Web Worker 回包），
  属 **MINOR**，`+b<批次>` 仅用于溯源到 CHANGELOG。按第六节「不编造一段看似精确
  的历史版本序列」的精神，**不补 11 次逐批递增**，做一次汇总递增：
  `4.1.0 → 4.2.0`（MINOR 归零 PATCH）、批次 `b202 → b213`，
  即 **`v4.2.0+b213`**，`batch: 213`，日期 2026-12-06。
- 同步范围：`dist/VERSION` → `node _ver.js` 重生成 `version.js`；两处回退快照
  改为 `Version4.2.0 b213`（`t_obf_head.js` 会把它们与 VERSION 逐字钉死）；
  `node _genver.js && node _genver_md.js` 重生成 `version.md`（596 → 623，分组
  统计与生成时间同步）；README 徽章/版本行改 `4.2.0 / b213`（2026-12-06）；
  `_verify_license.py` 里写死的 `'4.1.0 / b202'` 改成动态读 VERSION；两份路线图
  的「版本号不改」口径改为「按版本规则递增」。
- **保留不改的历史事实**：README「b202 原创部分由 MIT 改为 GPL-3.0-only」、
  KAT 元数据里 b192 / b202 的批次描述——这些是当时真实发生的变更，不是当前版本声明。
- `版本规则.md` 本身未改；AGPL-3.0-only / NOTICE / FSF 官方 LICENSE 全文未动。

# b213 · 自定义变量名（2026-12-06，623 条不变）

- 需求：混淆产物里 LsCT 会随机生成 `_k64a` / `_tb9i` / `_efuc` / `_c2yq` /
  `_z7nb` / `_jjh7` 这类短名，希望换成指定的字符，例如
  `local _z7nb=0` → `local myCheck=0` 或 `local LaevatainAwA=0`。
- 新增 `CryptoJS/crypto_obf_custom.js`，插在 `crypto_obf_common.js` 之后、
  所有 obf 引擎之前：包装全局 `reg()`，对所有 id 含 `-obf-` 的条目把 `enc`
  包一层，从参数框第 3 个参数读 `names=` / `prefix=` / `rename=`，在产物
  【文本层】做词法安全的标识符替换。一处包装覆盖 Lua 20 档 + 多语言全部混淆档。
- 参数（值可含逗号/冒号）：
  * `names=_z7nb:myCheck,_k64a:myQ` —— 精确映射 old:new
  * `names=LaevatainAwA,Laevatain_sky` —— 按辅助名出现顺序依次命名
  * `prefix=Laevatain` —— 全部改成 `Laevatain_1`, `Laevatain_2`, …
  * `rename=myA,myB` —— deobf 侧同义别名，把还原结果里的乱码局部名改掉
  * 不填参数时产物与原来**逐字节一致**，绝不偷偷改名
- 安全约束：
  * 词法扫描跳过短引号 / `[[..]]` / `[=[..]=]` 长字符串与注释，只改代码区
    标识符，**载荷字节一个都不动**；
  * 只改 `^_[A-Za-z0-9_]{2,9}$` 随机短名，排除 `_Ls*` 固定骨架（改了会让
    反混淆认不出 Chain / VM / Onion 的解码器）与 `_G` / `_VERSION` / `_ENV`；
  * 新名须合法 Lua 标识符、非关键字、不与已有标识符冲突、彼此不重复，
    不合格的跳过；不往产物追加任何注释（Makefile / jq / sed 的 `--` 会破坏语法）；
  * 反混淆侧复用同一函数，`report=1` 会把 `old→new` 写进报告行。
- 验收 `testscript/t_b213.js` **56/0**：真实 OBF 引擎生成产物，断言精确映射 /
  顺序分配 / prefix / 载荷字节不变 / 非法名拒绝 / 非 Lua 档位 `vm.Script`
  语法合法 / 自定义名后反混淆仍可用 / 字符串与注释内同名文本不动 / 防假绿。
  `t_b212` 102/0、`t_b211` 65/0 无回归。
- 修的测试用例坑（不是实现 bug）：把「一个变量在产物里出现 5 次」误判成
  「重复替换」；拿 Lua 样本喂 JS 档位再用 `vm.Script` 判语法；用裸 `--`
  查追加注释，而署名头 `// --- Laevatain...` 本身就含 `--`。

# b212 · 反混淆「运行期层」参数化还原（2026-12-06，623 条不变）

- 上一版把「控制流平坦化 / FSM / VM / XOR / Onion / Chain / Nibble / Affine / Reader /
  Armor / Ultra / Pack」一律列为「运行期结构需原解码器，静态逆不覆盖」——**这个判断太保守，也错了**。
  LsCT 混淆公共层明写「可读性混淆，不是加密；解码器与原文同处一个文件」，这些层的解码器
  和参数本来就明文留在产物里：Chain 的 `_Lsp=165`、Affine 的 `-71-` / `173*`、VM 的
  `_LsP={1,4,3,2,5}`、XOR 的 `((KEY+Q+(o+i)*31)%256)`、Flatten 的 `_rx07=N` 状态转移。
  静态逆不需要执行产物，按格式解析即可。
- 新增 `runtimeLayers()`：**不填参数也能自动提取还原**；参数用于覆盖与校验（产物被截断 /
  解码器被删 / 想强制指定时才需要）。参数写在参数框，空格或逗号分隔，数值可带 0x：
  `xor=` `xorq=` `xorstep=` `xorpad=` `xoroff=` `iv=` `a=` `b=` `layers=` `perm=1,4,3,2,5`
  `order=0,5,4,1,2,3` `start=` `keep=1` `report=1` `lang=lua`。
- 显式值优先；与产物内提取值不一致时报告写「填入 X，产物内为 Y」并提示核对可读性，
  解出不可读文本时额外告警。`report=1` 把已用参数、冲突、不可恢复项写进输出顶部。
- **还原边界（不假称）**：这些层之前已做词法压缩 + 局部重命名，结果是「压缩/重命名后的
  等价源码」，不是原始输入文件；标识符映射、注释、空白、原 if/while 块结构没随产物保存，
  填任何参数都变不回来。控制流平坦化只能展开成顺序语句列表。
- 修的真坑：
  1. XOR 正则把 `#s-2` 写在密钥流表达式之后，而产物里它在【之前】，整层不命中；
  2. `parseParams` 用 `[^,\s]+` 截值，把 `perm=1,4,3,2,5` 截成 `1` → 改成按下一个 `key=` 切值；
  3. `note()` 拿填入值和自己比，差异永远检测不到 → 改成和产物内自动值比；
  4. 恒假谓词正则写成 `if(...%2==0)then`，真实形态是 `if(...)%2==0 then` → 死代码没剥净；
  5. Flatten 状态体尾部残留 `elseif`；
  6. `layers=1` 被后续 `dddConst` / `stripDead` 带着继续剥，改成独立计数；
  7. `report=1` 原依赖调用方传 `opt.report`，内核路径不出报告 → 直接从参数串读。
- 验收 `testscript/t_b212.js` **102/0**：jsdom 加载真实页面、用现有 OBF 引擎生成 12 个
  Lua 运行期档产物，断言装载器剥净 / 字符串常量可读 / 分派壳展开 / 参数覆盖与冲突 /
  改 1 字节防假绿 / 不假称逐字节还原。`t_b211` 65/0 无回归。

# b211 · 反混淆（LsCT 产物还原，2026-12-06，623 条）

- 新增 `deobf` 条目（组「反混淆」）：把 LsCT 自家「XX 混淆」产物静态还原回原文。
  纯 JS、零联网、零 TS/WASM/CDN，不执行产物里的任何代码。
- 依据：混淆公共层明写「可读性混淆，不是加密；解码器与原文同处一个文件」，
  变换只做切片替换、未触及的缩进与换行逐字节保留，输出首部固定两行 LsCT 署名
  （含档位名）。因此按署名档位驱动逆规则，避免误伤原文自带的 `0x` 字面量。
- 逐字节可还原：整块字节装载（py `exec(bytes([...]))` / js `Uint8Array.from([...])` /
  php `eval(base64_decode(...))`）、`_LsCT_P`/`_LsCT_S` 字符串池内联、hex/oct/Unicode
  字符串转义、HTML 实体、拆分字符串合并、Radix `0x` 字面量、属性改写、ANSI-C 引号、
  `${var}`、CSS 选择器转义、纯数字不透明常量折叠。
- **不可恢复，报告里明确列出、绝不假称还原**：注释擦除 / 词法压缩 / 空白压缩 /
  局部重命名 / 控制流平坦化 / FSM / VM / Ultra / Armor / Onion / Chain / Reader /
  Nibble / Affine / Junk / MBA 膨胀 / 死代码，以及颜色 / 零值 / calc / 引号 / 分隔符
  等「等价但字节不同」的改写。
- 参数 `report=1` 在输出顶部附语言适配的还原报告；`lang=py/js/lua/html/css/sql/sh`
  决定报告注释符。仅针对 LsCT 自家产物，第三方混淆器不在范围。
- 验收 `testscript/t_b211.js`：jsdom 加载真实页面，用现有 OBF 引擎生成产物，
  与【原始输入字符串】逐字节对拍；每段带「产物去署名后必须 ≠ 原文」防恒等假绿，
  有损档断言不假称还原；另含零联网、无 eval、改 1 字节、空输入、报告输出断言。

# b210 · 手搓 Web Worker 回包（2026-12-06，622 条不变）

- 找回前 Agent 手搓的**零依赖 Web Worker**：原文件 `dist/attic/crypto_worker.js`，
  因 `_pack.sh` 的「混入 attic/ → FATAL」硬闸门一直被挡在交付包外。
  主逻辑 `Encryption_and_decryption_logic.js` 里 `new Worker('crypto_worker.js')` 始终在，
  但包里缺文件 → 创建失败 → 静默回退主线程，**Worker 从未真正启用过**。
- 现把重做版放到 `dist/crypto_worker.js`（包根），`_pack.sh` 加硬闸门保证随包分发；
  `attic/` 原件保留不动。
- 适配当前 bundle 结构：
  - `importScripts` 只加载 `version.js` / 主逻辑 / `crypto_tables.js` / `crypto_core.js` /
    `crypto_modes.js` 这 5 个（注册 127 个算法，覆盖 `WW_STATELESS` 全部 36 个
    无状态哈希 / KDF / MAC）；`bundle-algo.js` 含 DOM 调用，在 Worker 里会抛错，不加载。
  - 加 `var window = self`，让算法文件里的 `window.__xxxTest` 等赋值落到 Worker 全局。
  - 修回传契约：算法结果若是字符串，先 `TextEncoder` 编成 UTF-8 字节再回传；
    主逻辑 `new Uint8Array(m.out)` → `bytesToStr` 的 `TextDecoder.decode` 才能还原。
    旧版 `Array.prototype.slice.call(字符串)` 会把 hex 切成字符数组，`a–f` 变 0 → 乱码。
- **口径澄清**：Web Worker 是浏览器本地线程，不需要联网，与「禁 TS / WASM / CDN」不冲突；
  上一轮把它并列成「需要联网的东西」是错的。本批仍零联网、零 TS / WASM / CDN。
- 降级不变：`file://` 下 Worker 被拦 / 加载失败 / 5s 超时，主逻辑自动回退主线程，结果一致。
- 验收：`testscript/t_b210.js`（vm 模拟 Worker 全局）33/0，含加载、36 算法覆盖、
  UTF-8 契约逐字符对拍、未知算法 / dec 拒绝、改 1 字节防假绿、零联网断言。

# b209 · 模式 I 收尾三条（2026-12-06，622 条）

- `xcb-v1`：AES-128 XCB v1（ePrint 2004/278 Appendix A）。链式轮密钥派生、
  GHASH 长度块、CTR 右 32 位递增三处口径全部校准；K0–K4 / X33 / D / C1 / F / G
  与 512 字节密文 **11 项官方中间值逐项对拍通过**。附录关联数据 Z 由 X1·K1^{-1}
  反解为 `0…01`（GF(2^128) 逆的单位元是 1<<127）。与已上线 `xcb` 不兼容。
- `aez-v5`：AEZ v5 规格 Figure 3/4 实现（AES4/AES10 = X⊕K0 再 4/10 次 aesenc、
  E^{j,i}、AEZ-hash、AEZ-core 及其逆），仅 AEZ-core（X≥32 字节）。
  david415/aez 参考 KAT 与 v5 口径不同（4320 组参数枚举未命中），**不标官方向量通过**；
  期望值由独立 Python 裁判产出、JS 第二实现逐字节对拍，参考原文向量仅留档。
- `fnr`：ePrint 2014/421 Algorithm 1/2（PwIP + 7 轮 Feistel + PwIP^{-1}）。
  论文因 A/B 随机矩阵导致无确定性官方向量；本条目把 A/B 改为 key 经 SHA-256
  确定性派生，可复现但**不兼容 Cisco libfnr**。独立双实现逐字节对拍。
- 全批纯 JS：AES 复用全局 `aesMakeBlockFn`，SHA-256 复用 `sha256Bytes`，
  AEZ 单轮 AES 内联 S-box/MixColumns；**零 TypeScript / WASM / CDN / 联网依赖**，file:// 直接可用。
- 裁判与口径分级见 `testvectors/b209_kat.json` 的 `meta` 字段；生成器 `_gen_b209.py`
  为唯一写入口，不随包分发。

# b208 · 模式 I 批次（2026-12-06，619 条）

- 落地：`eme`（EME 原版，Halevi–Rogaway 2003 / ePrint 2003/147）。官方向量为 Halevi EME-32 的
  `buf9F2E` / `buf0809`（rfjakob/eme/eme32_test.go，源自 P1619 邮件 pdf00020.pdf 与 msg00218.html）；
  独立 Python 裁判先与官方值逐字节交叉校验，再由 JS 第二实现逐字节对拍 `testvectors/b208_kat.json`。
- 与已上线 `eme2`（IEEE 1619.2）严格区分：EME 原版无 AD、tweak 固定 16 字节、倍乘方向相反。
- **本批未接线（按「拿不到可对拍的官方向量 / 参考实现口径对不上不接线」规矩留白）**：
  - XCB v1（2004/278 Appendix A）：K0..K4 为链式派生且与 Algorithm 1 文字不一致，
    附录未公开关联数据 Z 的 16 字节明文，GHASH 输入口径无法独立复现。附录全部中间值与
    512 字节密文已固化进 `testvectors/b208_kat.json`。
  - FNR（2014/421）：论文 §4.3 明确「results might vary due to the choice of A,B Matrices」，
    向量不可复现；Cisco libfnr 只有往返自检、无确定性 KAT。
  - AEZ v5（2014/793 + Rogaway 规格）：规格与 david415/aez 参考 KAT 均已取到，但降轮
    AES4/AES10、Extract 子钥切分与 AEZ-hash 的 tweak 编码未对齐参考实现，首条 KAT 即不匹配。
- 免费来源与链接详见 `_modeI_docs/模式I_KAT链接清单.md`（不进交付包）。

# b207 · 算法 E/F/H + 模式 J/M（2026-12-06，618 条）

- 算法 E：RC4-drop1536 / RC4-drop3072（丢前 N 字节密钥流的 RC4 变体）
- 算法 F：Chaskey-12 / Chaskey-LTS（16 轮）轻量 ARX MAC
- 算法 H：StrKey（Stellar/XRP，CRC16-XModem）、SS58（Polkadot，内联 BLAKE2b-512）
- 模式 J：PMAC、XCBC-MAC（AES-128 并行/任意长度 MAC）
- 模式 M：LUKS2 头只读解析、ESSIV-SHA512 salt 派生
- 裁判：独立 Python 双实现（_gen_b207.py → testvectors/b207_kat.json），逐字节对拍；未冒充官方 KAT
- 算法 J（LWC AEAD）与模式 I（宽块）按「拿不到官方向量不上线」留白，链接见会话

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

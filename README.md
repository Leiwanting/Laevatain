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

**English** | [简体中文](README_zh-CN.md) | [日本語](README_ja-JP.md) | [한국어](README_ko-KR.md)

<!-- The top wordmark is a repo-relative SVG (LsCT_logo_clean.svg, pure paths, no font dependency) and does not touch the network. The badges are shields.io URLs returning SVG images, embedded with <img> in Markdown. They are documentation-only: index.html never loads them; the runtime stays zero-external-link, zero-upload. -->

## Encryption / Decryption Toolbox

A **pure front-end, offline-capable** cryptography toolbox: a single-page HTML app with no backend, no network access and no data upload.

It ships **635 algorithm entries** across 32 categories (authoritative count: `TOTAL|635` in `算法清单.txt`), covering encoding, hashes, symmetric and asymmetric ciphers, post-quantum schemes, elliptic curves and advanced algebra, threshold cryptography, authenticated encryption, checksums and 18 kinds of code obfuscation.

- **License**: **AGPL-3.0-only** (full GNU AGPL v3 text in `LICENSE`; §13 covers SaaS; third-party components keep their own licenses, see `THIRD_PARTY_NOTICES.md`)
- **Commercial licensing**: **not offered** at present; the copyright holder will announce it separately if that changes
- **Third-party sources**: see `THIRD_PARTY_NOTICES.md`
- **Version**: `4.8.11 / b257` (2027-01-01, see VERSION / version.js; SemVer, no codename)
- **Official name**: `Laevatain_sky's Cryptography Toolbox` (never translated, in any of the twelve languages)

> **License history**: at b202 the original code moved from MIT to GPL-3.0-only; it has now moved to **AGPL-3.0-only**
> (GNU Affero GPL v3), closing GPLv3's SaaS gap. GPLv3 triggers the source-offering duty on *distribution*,
> so turning this project into a hosted service did not trigger it; AGPLv3 **§13 Remote Network Interaction**
> explicitly requires offering Corresponding Source when a modified version is served over a network.
> The root `LICENSE` is the verbatim FSF official `agpl-3.0.txt` (34,523 B / sha256 `0d96a4ff…`) and
> **must not be edited**: the `or later version` in the closing "How to Apply" appendix is only FSF's generic
> template example and does not grant such permission here; see `NOTICE` for the `-only` wording and how to verify LICENSE.
> Every JS file under `CryptoJS/` carries an
> `SPDX-License-Identifier: AGPL-3.0-only` header and states the §13 network clause. The sole exception is the
> third-party vendor `CryptoJS/luaparse.js` (MIT), which is **not relicensed**, as its header states explicitly.
> Other third-party components (Botan / liboqs / PQClean / arkworks / Google Adiantum, etc.)
> remain under their original licenses, itemised in `THIRD_PARTY_NOTICES.md`.
> **AGPL-3.0-only is currently the only license; no commercial exception is offered.** Any later dual-licensing will be announced separately.

---

## Quick start

Open `index.html` in a browser. **No build step, no server required.**

```
git clone <repository-url>
cd <repository-dir>
# double-click index.html, or:
python3 -m http.server 8000   # then open http://localhost:8000
```

> If you open the local files via `file://`, some browsers restrict WebCrypto. If you see a message such as "SHA-384 unavailable",
> use the local-server command above.

---

## Highlights

- **Pure front-end**: every operation runs inside the browser; keys and plaintext **never leave the machine**
- **Offline**: no CDN, no network requests (README badges are documentation images only, never loaded at runtime)
- **635 algorithms / 32 categories**: from classical ciphers to post-quantum (ML-KEM / ML-DSA / SPHINCS+ / HQC / sntrup761 / all 5 McEliece parameter sets / FrodoKEM (640/976/1344) / Falcon verify·sign·keygen / XMSS / LMS / BIKE / age v1 / AEGIS-128L·AEGIS-256 / ZUC-128-EEA3·EIA3 / MARS-128·192·256), plus 18 kinds of code obfuscation (C++/Java/Python/JS/HTML/CSS/Lua/Shell/WASM/Rust/PHP/Perl/Tcl/Awk/SQL/Makefile/jq/sed)
- **Complete Chinese national algorithms**: SM2 (sign / encrypt / key agreement), SM3, SM4, SM9 (identity-based), ZUC-128
- **Official-vector verification**: core algorithms checked against RFC / NIST / BIP / 3GPP and official reference implementations
- **Built-in self-test**: a button in the UI checks algorithm availability in one pass

---

## Algorithm coverage

Counted by the 32 categories of `算法清单.txt`, **635** in total (matching `TOTAL|635` at the end of that file);
entries added at b202 (SIPHash-128, TupleHash, ParallelHash, Makefile/jq/sed obfuscation, etc.) are included.

| Category | Count | Examples |
|---|---|---|
| Encoding | 29 | Base64/32/58/85/91, Bech32/32m, BIP-39, Punycode, CBOR |
| Classical ciphers | 6 | Vigenère, Atbash, Affine, Rail Fence, Playfair, Bacon |
| One-way hashes | 108 | SHA-2/3、BLAKE2/3、SM3、Streebog、Skein、Tiger、Whirlpool、Argon2、RIPEMD 全族、SipHash、TupleHash、ParallelHash、KT128/256 |
| Symmetric ciphers | 144 | AES/ARIA/Camellia/SM4/Serpent/Twofish、Adiantum、Ascon、ChaCha20、MARS、LEA、HCTR2、FPE |
| Asymmetric ciphers | 40 | RSA-OAEP/PSS、SM2、SM9、IBE、SPAKE2+、SRP-6a、HPKE、NaCl box、age |
| Digital signatures | 9 | ECDSA, DSA, SM2 signatures, PASETO v2/v4.public |
| Key tools | 6 | keygen (19 kinds), key derivation, X25519, TLS 1.3 HKDF-Expand-Label, age keygen |
| Checksums | 10 | CRC-8/16/24/32/32C/64、Adler32、FNV-1a |
| Post-quantum crypto | 71 | ML-KEM/DSA, SPHINCS+, HQC, sntrup761, McEliece (all 5 parameter sets), FrodoKEM, BIKE, MAYO, MQOM |
| Elliptic curves & advanced algebra | 29 | BLS12-381/377、BN254、Ed448/X448、KZG、Verkle、Bulletproofs |
| Distributed & threshold crypto | 13 | Shamir split/restore, Feldman VSS, Pedersen DKG, nine Π proofs of GG18/CGGMP21 |
| Authenticated encryption | 21 | Ascon-128a, AES-128/192/256-EAX, AEGIS, Deoxys, OCB, XEX, etc. |
| Key derivation | 3 | MTProto 2.0 / 1.0 KDF、bcrypt-pbkdf |
| Post-quantum (signing & keygen) | 30 | Falcon verify/sign/keygen, XMSS, LMS, SLH-DSA |
| Code obfuscation (18 kinds) | 92 | C++ / Java / Python / JS / HTML / CSS / Lua / Shell / WASM / Rust / PHP / Perl / Tcl / Awk / SQL / Makefile / jq / sed |
| **Total** | **635** | matches `TOTAL|635` |

Full catalog: `算法清单.txt` (project root, includes measured timings).

---

## Verification & quality

This project follows one rule: **no authoritative vectors, no release**.

- Prefer test vectors from **RFC / NIST CAVP / BIP / 3GPP / official reference implementations**
- When official vectors are unavailable, compile the official C reference in a sandbox to produce them (McEliece, FrodoKEM, sntrup761, Adiantum)
- Critical algorithms are verified **in both directions**: not only self round-trips, but byte-for-byte cross-checks against independent implementations (Python `gmalg`, `pycryptodome`, Botan, Google Adiantum, etc.)

Test scripts are `t_*.js` in the repository, runnable directly with Node; `testvectors/` holds frozen official vectors.
Algorithm scripts under `CryptoJS/` are merged into `bundle-*.js` in `index.html` load order,
and `testscript/t_bundle.js` verifies the bundles are byte-identical to their sources.

---

## ⚠️ Security disclaimer

**This is a tool for learning cryptography and validating implementations, not a production-grade security product.**

1. Some algorithms are **considered insecure** (DES, RC4, MD5, SHA-1, CAST5, RC2, Tiger, etc.), kept only for legacy-data compatibility / teaching comparison; the UI marks them, **do not use them in new systems**.
2. No professional security audit has been performed.
3. Randomness relies on the browser's `crypto.getRandomValues`; use a vetted native library for highly sensitive scenarios.
4. Some post-quantum parameter sets are still in standardisation; implementations follow the official reference versions.
5. **Compliance risk is to be assessed independently**; the program is provided under AGPL-3.0 §§15–17 "**without any warranty**" and the author accepts no liability (full text in `LICENSE`).

---

## 🛡 Threat model (side channels)

This project **offers no side-channel protection**. This section states honestly what is mitigated and what cannot be,
so that "it encrypts and decrypts correctly" is not mistaken for "it resists attacks".

### Mitigated (algorithm layer)

| Location | Original risk | Mitigation |
|---|---|---|
| Blowfish π constants | Expanding π with BigInt at runtime: insufficient precision silently yields **non-standard constants** — encryption/decryption and self round-trips still pass, but nothing interoperates | Hard-coded standard 8336-bit hex expansion; 4 anchor values + three FNV-1a checksums (P / S / whole table) verified at startup |
| Modular exponentiation `modPow` | Classic square-and-multiply **multiplies only when the exponent bit is 1**; the branch depends on private-key bits and is distinguishable by high-resolution timing | Replaced with a **Montgomery ladder**: two multiplications plus one constant-time selection (`x1 ^ (m & (x1 ^ x2))`) on every step |
| IDEA `ideaMul` | Branches on `a === 0` and `x < 0` vary with input data | Rewritten with masked arithmetic (`v & -(cond)`) so the execution path is input-independent |

### Cannot be avoided (JS runtime layer)

The following are **not implementation defects but inherent limits of JavaScript**; every pure-JS crypto library faces them:

1. **BigInt arithmetic is not constant-time.** Even with branch-free algorithm code, engine-level multiplication and modulo timings still vary with operand size and are outside the code's control.
2. **S-box table lookups cannot be defended against cache side channels.** JS cannot control array memory layout and has no `prefetch`-like primitive; hit/miss timing differences are exploitable by Flush+Reload-style attacks.
3. **JIT compilation and GC add uncontrollable noise**: repeated runs of the same code already have an unstable timing distribution.
4. **Elliptic-curve scalar multiplication is still variable-time.** All sites still use naive double-and-conditional-add
   (SM2 / SM9 / BLS12-377 / BN254 / Ed25519 / X448, etc.) and have **not** been converted to a Montgomery ladder.
   Doing so requires conditional swaps and point-at-infinity handling per curve, which is risky and scheduled separately; until then timings on these curves correlate with private-key bits.

Therefore, even with branch leakage removed at the algorithm layer, **no claim of timing-attack resistance can be made**.

### Conclusion

- ✅ Suitable for: learning, teaching, implementation validation, offline data processing, interoperability tests against other implementations.
- ❌ Not suitable for: scenarios where an attacker **can run high-resolution timing code on the same device** (e.g. a malicious script with a `SharedArrayBuffer` timer), or any production environment requiring physical / side-channel resistance.

> For genuine side-channel resistance use an audited native library (e.g. libsodium or OpenSSL's constant-time implementations),
> not browser JavaScript.

---

## Third-party sources & licenses

Implementations drew on **constant tables and official test vectors** from Botan, Google Adiantum, the Ascon and BLAKE2
reference implementations, liboqs, PQClean, arkworks-rs, RHash, gmalg, TES, ocb3 and similar projects,
plus normative values from RFC / NIST / IEEE / BIP / 3GPP specifications.

See `THIRD_PARTY_NOTICES.md` for the per-item original licenses and compatibility analysis.
After the original code moved to AGPL-3.0-only, third-party components **still keep their own licenses**;
permissive MIT / BSD / CC0 components may be incorporated into an AGPL-3.0-only work without being relicensed.
`CryptoJS/luaparse.js` is a bundled third-party MIT vendor with an explicit license-exception header.
Copyright ownership, the `-only` wording, wordmark font credit and the LICENSE verification command are in `NOTICE`.

Note: algorithm parameters (S-boxes, curve parameters, NIST constants, etc.) are **normative values** published by
standards bodies, i.e. factual data not subject to copyright.

---

## About the README badges

The top wordmark `LsCT_logo_clean.svg` is a **repo-relative reference** (Inter Display Bold outlines converted to paths,
pure paths, zero font dependency) and does not touch the network. The coloured capsules below come from
[shields.io](https://shields.io) as **static badges**: a URL with query parameters returns an SVG image, embedded in
Markdown as `![alt](URL)` or HTML `<img src="URL">` and rendered by GitHub / GitLab. For example:

```
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
```

For longer "grey-left / coloured-right" two-segment content, use the `static/v1` query form
(e.g. `LICENSE | LGPL-3.0`, `CODE SIZE | 5.3 MiB`); the three newer badges at the top use it:

```
![Post-Quantum](https://img.shields.io/static/v1?label=Post-Quantum&message=ML-KEM%20%2F%20ML-DSA%20%2F%20SPHINCS%2B&color=7b3fa1&labelColor=555&style=for-the-badge)
![Vectors](https://img.shields.io/static/v1?label=Vectors&message=RFC%20%2F%20NIST%20%2F%203GPP&color=0b7a52&labelColor=555&style=for-the-badge)
![i18n](https://img.shields.io/static/v1?label=i18n&message=12%20Languages&color=e07b39&labelColor=555&style=for-the-badge)
```

- `badge/left-right-colour` sets the capsule text and background; `--` stands for a hyphen inside the text
- `static/v1` passes `label` + `message` + `color` + `labelColor` separately, so long text needs no hyphen escaping;
  write spaces as `%20`, `/` as `%2F`, `+` as `%2B`
- `logo=html5` / `logo=javascript` / `logo=css3` come from Simple Icons; `logoColor` sets the icon colour
- `style=for-the-badge` is the large rounded capsule; `flat` / `flat-square` / `plastic` also exist
- For full offline use, save the returned SVG as `badge-html5.svg` and switch to the relative `![HTML5](badge-html5.svg)`
- The same applies to the wordmark: `LsCT_logo_clean.svg` is already an offline vector file in the repo

These badges **exist only in the README** and are never loaded by `index.html`; the zero-CDN / zero-upload runtime promise is unaffected.

**i18n coverage** (what `12 Languages` actually means, so missing translations are not passed off as done):

| Content | Coverage |
|---|---|
| UI shell (260 keys: buttons / labels / errors / navigation) | All twelve: Simplified & Traditional Chinese, English, Japanese, Korean, French, German, Russian, Spanish, Portuguese (BR), Italian, Indonesian |
| Three `<details>` long notes, font credit, disclaimer | **Six** languages: zh / en / es / pt-BR / it / id; ja / ko / fr / de / ru fall back to English |
| 578 algorithm descriptions (`Multilingual/i18n_algo*.js`) | Still 8 columns; es / pt-BR / it / id fall back to English via `I18N.algoInfo` |
| README documents | **Four**: `README.md` (English, default), `README_zh-CN.md`, `README_ja-JP.md`, `README_ko-KR.md`; inline links below the badges |

Long notes and algorithm descriptions are **never machine-translated**: a half-broken translation misleads more than an
English fallback. The fallback chain is "current language → English → Chinese", never `undefined` or an empty string.
Algorithm names, mode abbreviations and the full product name are identical across all twelve languages so they never
drift from official documentation. RTL languages such as `ar` / `he` also require `dir` and layout changes and are a separate round.

---

## Directory layout

```
index.html                     main UI
style.css                      stylesheet
Encryption_and_decryption_logic.js   main logic & algorithm registry
crypto_*.js                    algorithm implementations (loaded in index.html order)
b377_*.js                      BLS12-377 pairing & hash-to-curve
bls_const.js / pqc_*.js        pairing constants & post-quantum core
CryptoJS/                      core algorithm scripts (AGPL-3.0-only + §13 header each)
bundle-*.js                    merged from the above in load order
version.js / VERSION           single source of truth for version
算法清单.txt                   full 635-entry catalog (TOTAL|635)
LICENSE                        GNU AGPL v3.0 full text (verbatim FSF .txt, 34,523 B)
THIRD_PARTY_NOTICES.md         third-party sources & licenses
NOTICE                         copyright / -only wording / LICENSE verification
testvectors/                   frozen official vectors
t_*.js                         test scripts (run with Node)
README.md / README_zh-CN.md / README_ja-JP.md / README_ko-KR.md   four-language docs (inline switch below badges)
```

---

## Acknowledgements

- Standards bodies (IETF, NIST, IEEE, 3GPP, BIP) for public specifications and test vectors
- The authors of the open-source cryptographic libraries listed above
- Development led by Laevatian, with AI assistance for implementation and verification

Copyright (C) 2026 Laevatain_sky (Laevatian) · original portions licensed **AGPL-3.0-only**, full text in `LICENSE`.

## De-obfuscation parameters (optional, normally leave blank)

> Variable names are **randomised on every run** for Lua obfuscators (the engine
> itself stays deterministic for reproducible verification). Pass `seed=123` to
> reproduce a previous file. `names=_ovoy` renames only the **first** auxiliary
> name; use `names=_z7nb:_ovoy` for a specific one, or `prefix=Foo` for all.

Clicking **Decrypt** on an obfuscated product restores it automatically; the parameter box is only needed when the
product is truncated, its decoder was deleted, or you want to force specific values:

- `xor=.. xorq=.. xorstep=31 xorpad=2 xoroff=..` (XOR string pool)
- `iv=165 a=37 b=71` (Chain / Affine), `layers=3 perm=1,4,3,2,5` (Onion / VM)
- `order=0,5,4,1,2,3 start=2 keep=1` (control-flow flattening / FSM)
- `names=_jjh7:myA` / `names=myA,myB` / `prefix=Foo` (custom variable names)
- `report=1 lang=lua` (attach a restoration report; choose the comment marker)

Runtime layers can only be restored to **equivalent source that has been minified / renamed**, not the original input file;
identifier mappings, comments, whitespace and the original block structure are not preserved in the product. Only LsCT's
own products are handled, the product code is never executed, and the implementation is pure JS with no network access.

## Custom variable names (obfuscation & de-obfuscation)

LsCT's source obfuscator generates random short internal names such as `_k64a` / `_z7nb` / `_jjh7`.
Fill in the **parameter box** with any of the following to replace them with your own names; leave it blank and the
product stays byte-identical to the original.

- `names=_z7nb:myCheck,_k64a:myQ` — exact `old:new` mapping
- `names=LaevatainAwA,Laevatain_sky` — assign names in order of appearance of the auxiliary names
- `prefix=Laevatain` — rename all to `Laevatain_1`, `Laevatain_2`, …
- `rename=myA,myB` — alias on the de-obfuscation side; renames garbled local names in the result (`report=1` shows `old→new`)

For **obfuscation entries** the product is renamed as it is generated; for the **de-obfuscation entry** (`deobf`) the
restored result is renamed in bulk. Both sides share the same lexically safe replacement: text with the same name inside
string literals and comments is preserved verbatim, payload bytes are untouched; only LsCT random short names in code
regions are changed, while the `_Ls*` fixed decoder skeleton and `_G`/`_VERSION`/`_ENV` are protected, so de-obfuscation
still works afterwards. New names must be legal Lua identifiers, not keywords, must not collide with identifiers already
in the product, and must be unique; invalid ones are skipped. Pure JS, no network, no TS/WASM/CDN, product code never executed.

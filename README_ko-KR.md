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

[English](README.md) | [简体中文](README_zh-CN.md) | [日本語](README_ja-JP.md) | **한국어**

<!-- 상단 워드마크는 저장소 내부 상대 경로 SVG(LsCT_logo_clean.svg, 순수 path, 글꼴 의존성 없음)이며 네트워크에 연결하지 않습니다. 배지는 shields.io가 쿼리가 붙은 URL로 반환하는 SVG 이미지를 Markdown의 <img>로 넣은 것입니다. 모두 문서 표시 전용이며 index.html은 불러오지 않습니다. 런타임은 여전히 외부 링크 0, 업로드 0입니다. -->

## 암호화 / 복호화 도구 상자

**순수 프론트엔드, 오프라인 사용 가능**한 암호학 도구 상자입니다. 단일 페이지 HTML 앱으로 백엔드도, 네트워크도, 데이터 업로드도 필요 없습니다.

현재 **635개 알고리즘 항목**(32개 분야, 공식 수치는 `算法清单.txt`의 `TOTAL|635` 기준)을 내장하고 있으며, 인코딩, 해시, 대칭·비대칭 암호, 양자내성, 타원곡선 및 고급 대수, 임계값 암호, 인증 암호, 체크섬, 그리고 18종의 코드 난독화를 다룹니다.

- **라이선스**: **AGPL-3.0-only**(GNU AGPL v3 전문은 `LICENSE`. §13 네트워크 조항이 SaaS를 포괄. 제3자 구성요소는 각자 라이선스 유지. `THIRD_PARTY_NOTICES.md` 참조)
- **상업 라이선스**: 현재 **제공하지 않습니다**. 저작권자가 추후 개방하면 별도 공지합니다
- **제3자 출처**: `THIRD_PARTY_NOTICES.md` 참조
- **버전**: `4.8.11 / b257`(2027-01-01, VERSION / version.js 참조. SemVer 준수, 코드명 없음)
- **정식 명칭**: `Laevatain_sky's Cryptography Toolbox`(12개 언어 모두 번역하지 않음)

> **라이선스 변경 내역**: b202에서 자작 부분을 MIT에서 GPL-3.0-only로 바꾸었고, 이번에 다시 **AGPL-3.0-only**
> (GNU Affero GPL v3)로 변경해 GPLv3의 SaaS 공백을 메웠습니다. GPLv3의 소스 제공 의무는 '배포'로 발생하므로
> 이 프로젝트를 호스팅 서비스로 제공해도 발생하지 않았지만, AGPLv3 **§13 Remote Network Interaction**은
> 수정판이 네트워크를 통해 원격 접근되는 경우 Corresponding Source를 제공하도록 명시합니다.
> 루트 `LICENSE`는 FSF 공식 `agpl-3.0.txt`의 원문 그대로(34,523 B / sha256 `0d96a4ff…`)이며
> **수정해서는 안 됩니다**. 끝의 "How to Apply" 부록에 있는 `or later version`은 FSF 범용 템플릿 예시일 뿐
> 이 프로젝트의 허가가 아닙니다. `-only` 표기와 LICENSE 전문 검증 방법은 `NOTICE`를 보세요.
> `CryptoJS/` 아래 모든 JS 파일 머리에는
> `SPDX-License-Identifier: AGPL-3.0-only`와 §13 네트워크 조항을 명시했습니다. 유일한 예외는
> 제3자 벤더 `CryptoJS/luaparse.js`(MIT)이며 **재라이선스하지 않았고** 머리에 그 사실을 분명히 적었습니다.
> 그 밖의 제3자 구성요소(Botan / liboqs / PQClean / arkworks / Google Adiantum 등)는
> 각자 원래 라이선스대로 유지하며 `THIRD_PARTY_NOTICES.md`에 항목별로 정리했습니다.
> **현재 허가는 AGPL-3.0-only 하나뿐이며 상업 예외는 없습니다**. 추후 이중 라이선스를 개방하면 별도 공지합니다.

---

## 빠른 시작

브라우저로 `index.html`을 열기만 하면 됩니다. **빌드도, 서버도 필요 없습니다.**

```
git clone <저장소-URL>
cd <저장소-디렉터리>
# index.html을 더블클릭하거나:
python3 -m http.server 8000   # 그 후 http://localhost:8000 접속
```

> 일부 브라우저는 `file://`에서 WebCrypto를 제한합니다. "SHA-384를 사용할 수 없습니다" 같은 메시지가 나오면
> 위의 로컬 서버 방식으로 여세요.

---

## 주요 특징

- **순수 프론트엔드**: 모든 연산이 브라우저 안에서 끝나며 키와 평문은 **기기를 떠나지 않습니다**
- **오프라인**: CDN에 의존하지 않고 네트워크 요청도 없습니다(README 배지는 문서용 이미지일 뿐 런타임에 로드되지 않음)
- **635개 알고리즘 / 32개 분야**: 고전 암호부터 양자내성까지(ML-KEM / ML-DSA / SPHINCS+ / HQC / sntrup761 / McEliece 5개 파라미터 전부 / FrodoKEM(640/976/1344) / Falcon 검증·서명·키 생성 / XMSS / LMS / BIKE / age v1 / AEGIS-128L·AEGIS-256 / ZUC-128-EEA3·EIA3 / MARS-128·192·256). 여기에 18종 코드 난독화(C++/Java/Python/JS/HTML/CSS/Lua/Shell/WASM/Rust/PHP/Perl/Tcl/Awk/SQL/Makefile/jq/sed)
- **중국 국밀 완비**: SM2(서명 / 암호화 / 키 협상), SM3, SM4, SM9(식별자 기반), ZUC-128
- **공식 벡터 검증**: 핵심 알고리즘을 RFC / NIST / BIP / 3GPP / 공식 참조 구현과 대조
- **내장 자체 점검**: 화면의 버튼 한 번으로 알고리즘 가용성 확인

---

## 알고리즘 범위

아래 표는 `算法清单.txt`의 32개 분야별 집계이며 합계 **635**(파일 끝 `TOTAL|635`와 일치).
b202에서 추가된 SIPHash-128, TupleHash, ParallelHash, Makefile/jq/sed 난독화 등도 포함되었습니다.

| 분야 | 개수 | 대표 |
|---|---|---|
| 인코딩 | 29 | Base64/32/58/85/91, Bech32/32m, BIP-39, Punycode, CBOR |
| 고전 암호 | 6 | 비주네르, Atbash, 아핀, 레일 펜스, Playfair, 베이컨 |
| 일방향 해시 | 108 | SHA-2/3、BLAKE2/3、SM3、Streebog、Skein、Tiger、Whirlpool、Argon2、RIPEMD 全族、SipHash、TupleHash、ParallelHash、KT128/256 |
| 대칭 암호 | 144 | AES/ARIA/Camellia/SM4/Serpent/Twofish、Adiantum、Ascon、ChaCha20、MARS、LEA、HCTR2、FPE |
| 비대칭 암호 | 40 | RSA-OAEP/PSS、SM2、SM9、IBE、SPAKE2+、SRP-6a、HPKE、NaCl box、age |
| 전자서명 | 9 | ECDSA, DSA, SM2 서명, PASETO v2/v4.public |
| 키 도구 | 6 | keygen(19종), 키 유도, X25519, TLS 1.3 HKDF-Expand-Label, age keygen |
| 체크섬 | 10 | CRC-8/16/24/32/32C/64、Adler32、FNV-1a |
| 양자내성 암호 | 71 | ML-KEM/DSA, SPHINCS+, HQC, sntrup761, McEliece(5개 파라미터 전부), FrodoKEM, BIKE, MAYO, MQOM |
| 타원곡선 및 고급 대수 | 29 | BLS12-381/377、BN254、Ed448/X448、KZG、Verkle、Bulletproofs |
| 분산·임계값 암호 | 13 | Shamir 분할/복원, Feldman VSS, Pedersen DKG, GG18/CGGMP21의 9개 Π 증명 |
| 인증 암호 | 21 | Ascon-128a, AES-128/192/256-EAX, AEGIS, Deoxys, OCB, XEX 등 |
| 키 유도 | 3 | MTProto 2.0 / 1.0 KDF、bcrypt-pbkdf |
| 양자내성(서명·키 생성) | 30 | Falcon 검증/서명/키 생성, XMSS, LMS, SLH-DSA |
| 코드 난독화(18종) | 92 | C++ / Java / Python / JS / HTML / CSS / Lua / Shell / WASM / Rust / PHP / Perl / Tcl / Awk / SQL / Makefile / jq / sed |
| **합계** | **635** | `TOTAL|635` 일치 |

전체 목록은 `算法清单.txt`(프로젝트 루트, 실측 소요 시간 포함)를 보세요.

---

## 검증과 품질

이 프로젝트는 "**공신력 있는 벡터가 없으면 출시하지 않는다**"는 원칙을 따릅니다.

- **RFC / NIST CAVP / BIP / 3GPP / 공식 참조 구현**의 테스트 벡터 우선
- 공식 벡터를 구할 수 없으면 공식 C 참조 구현을 샌드박스에서 컴파일해 직접 생성(McEliece, FrodoKEM, sntrup761, Adiantum 등)
- 중요 알고리즘은 **양방향** 검증: 자기 왕복뿐 아니라 독립 구현(Python `gmalg`, `pycryptodome`, Botan, Google Adiantum 등)과 바이트 단위 교차 대조

테스트 스크립트는 저장소의 `t_*.js`이며 Node로 바로 실행할 수 있습니다. `testvectors/`에 고정한 공식 벡터를 보관합니다.
`CryptoJS/` 아래 스크립트는 `index.html` 로드 순서대로 `bundle-*.js`로 합쳐지고,
`testscript/t_bundle.js`가 번들과源文件의 바이트 단위 일치를 검증합니다.

---

## ⚠️ 보안 면책

**이 프로젝트는 암호학 학습과 구현 검증용 도구이지, 운영 환경용 보안 제품이 아닙니다.**

1. 일부 알고리즘은 **안전하지 않다고 판단됩니다**(DES, RC4, MD5, SHA-1, CAST5, RC2, Tiger 등).
   과거 데이터 호환 / 교육용 대비로만 남겨 두었고 화면에 경고를 표시합니다. **새 시스템에 쓰지 마세요**.
2. 전문 보안 감사를 받지 않았습니다.
3. 난수는 브라우저의 `crypto.getRandomValues`에 의존합니다. 민감도가 높은 장면에서는 검증된 전문 라이브러리를 쓰세요.
4. 양자내성 알고리즘 중 일부 파라미터는 아직 표준화 진행 중이며, 구현은 공식 참조 버전을 따릅니다.
5. **규정 준수 위험은 사전에 평가해야 합니다**. 본 프로그램은 AGPL-3.0 제15–17조 "**어떠한 보증도 제공하지 않음**"에 따라 제공되며,
   저자는 어떤 손실에도 책임지지 않습니다(전문은 `LICENSE`).

---

## 🛡 위협 모델(부채널)

이 프로젝트는 **부채널 방어를 제공하지 않습니다**. 무엇이 완화되고 무엇이 회피 불가능한지 솔직히 적어,
"암호화·복호화가 정확하다"를 "공격에 견딘다"로 오해하지 않도록 합니다.

### 완화됨(알고리즘 계층)

| 위치 | 원래 위험 | 처리 |
|---|---|---|
| Blowfish π 상수 | 런타임에 BigInt로 π를 전개하면 정밀도 부족으로 **비표준 상수**가 조용히 생긴다. 자기 왕복은 통과하지만 다른 구현과 호환되지 않는다 | 표준 8336비트 16진 전개를 하드코딩하고, 시작 시 앵커 값 4개와 P / S / 전체 FNV-1a 체크섬 3개를 검증 |
| 모듈러 거듭제곱 `modPow` | 고전적 square-and-multiply는 **지수 비트가 1일 때만 곱하므로** 분기가 개인키 비트에 의존해 고해상도 타이밍으로 구분된다 | **Montgomery ladder**로 교체. 매 단계 항상 두 번 곱하고 상수시간 선택(`x1 ^ (m & (x1 ^ x2))`)을 한 번 수행해 분기 누출 제거 |
| IDEA `ideaMul` | `a === 0`, `x < 0` 분기가 입력 데이터에 따라 달라짐 | 모두 마스크 연산(`v & -(cond)`)으로 바꿔 실행 경로를 입력과 무관하게 만듦 |

### 회피 불가(JS 런타임 계층)

아래는 **구현 결함이 아니라 JavaScript 언어 자체의 한계**이며, 순수 JS 암호 라이브러리라면 모두 같은 처지입니다.

1. **BigInt 연산은 상수시간이 아닙니다**. 알고리즘 계층에서 분기를 없애도 엔진 내부의 곱셈·나머지 연산 시간은 피연산자 크기에 따라 달라지고 코드로 통제할 수 없습니다.
2. **S-box 조회의 캐시 부채널은 막을 수 없습니다**. JS는 배열 메모리 배치를 제어할 수 없고 `prefetch` 같은 수단도 없어, 히트/미스 시간차를 Flush+Reload 계열 공격에 이용할 수 있습니다.
3. **JIT 컴파일과 GC가 만드는 노이즈는 통제 불가**이며, 같은 코드를 여러 번 실행해도 시간 분포 자체가 불안정합니다.
4. **타원곡선 스칼라 곱은 여전히 변시간입니다**. 현재 모든 곳이 "배점 + 조건부 가점"의 단순 구현
   (SM2 / SM9 / BLS12-377 / BN254 / Ed25519 / X448 등)이며 **Montgomery ladder로 바꾸지 않았습니다**.
   개조에는 곡선마다 조건 교환과 무한원점 처리가 필요해 위험이 커 별도 일정으로 잡았습니다. 그 전까지 이 곡선 연산 시간은 개인키 비트와 상관됩니다.

따라서 알고리즘 계층에서 분기 누출을 제거해도 **타이밍 공격 저항성을 주장할 수 없습니다**.

### 결론

- ✅ 적합: 학습, 교육, 구현 검증, 오프라인 데이터 처리, 다른 구현과의 상호운용성 시험.
- ❌ 부적합: 공격자가 **같은 기기에서 고해상도 타이밍 코드를 실행할 수 있는** 장면(악성 스크립트 + `SharedArrayBuffer` 타이머 등), 그리고 물리 / 부채널 저항이 필요한 모든 운영 환경.

> 진짜 부채널 저항이 필요하면 감사된 네이티브 암호 라이브러리(libsodium, OpenSSL의 상수시간 구현 등)를 쓰세요.
> 브라우저 JavaScript가 아닙니다.

---

## 제3자 출처 및 라이선스

구현 과정에서 Botan, Google Adiantum, Ascon 공식 참조, BLAKE2 공식 참조, liboqs, PQClean,
arkworks-rs, RHash, gmalg, TES, ocb3 등의 **상수표와 공식 테스트 벡터**를 참고했고,
RFC / NIST / IEEE / BIP / 3GPP의 규범적 수치를 사용했습니다.

자세한 내용은 `THIRD_PARTY_NOTICES.md`에 원 라이선스와 호환성을 항목별로 정리했습니다.
자작 부분을 AGPL-3.0-only로 바꾼 뒤에도 제3자 구성요소는 **각자 원 라이선스대로 유지**됩니다.
MIT / BSD / CC0 등 관대한 라이선스 구성요소는 AGPL-3.0-only 저작물에 편입될 수 있으며 재라이선스가 아닙니다.
`CryptoJS/luaparse.js`는 동봉된 제3자 MIT 벤더로 머리에 라이선스 예외를 명시했습니다.
저작권 귀속, `-only` 표기, 워드마크 글꼴 귀속, `LICENSE` 전문 검증 명령은 `NOTICE`를 보세요.

덧붙이면 알고리즘 파라미터(S-box, 곡선 파라미터, NIST 상수 등)는 표준화 기관이 공개한 **규범적 수치**,
즉 사실 데이터이므로 저작권 대상이 아닙니다.

---

## README 배지에 관하여

상단 워드마크 `LsCT_logo_clean.svg`는 **저장소 내부 상대 경로 참조**(Inter Display Bold 글리프를 아웃라인화,
순수 path, 글꼴 의존성 없음)이며 네트워크에 연결하지 않습니다. 아래 알록달록한 캡슐은 [shields.io](https://shields.io)의
**정적 배지**입니다. 쿼리가 붙은 URL이 SVG 이미지를 반환하므로 Markdown에서 `![설명](URL)` 또는 HTML `<img src="URL">`로
넣으면 GitHub / GitLab이 README를 그릴 때 표시됩니다. 예:

```
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
```

"왼쪽 회색·오른쪽 컬러" 2단으로 긴 내용을 넣을 때는 `static/v1` 쿼리 형식을 씁니다
(예: `LICENSE | LGPL-3.0`, `CODE SIZE | 5.3 MiB`). 상단의 새 배지 3개가 이 형식입니다:

```
![Post-Quantum](https://img.shields.io/static/v1?label=Post-Quantum&message=ML-KEM%20%2F%20ML-DSA%20%2F%20SPHINCS%2B&color=7b3fa1&labelColor=555&style=for-the-badge)
![Vectors](https://img.shields.io/static/v1?label=Vectors&message=RFC%20%2F%20NIST%20%2F%203GPP&color=0b7a52&labelColor=555&style=for-the-badge)
![i18n](https://img.shields.io/static/v1?label=i18n&message=12%20Languages&color=e07b39&labelColor=555&style=for-the-badge)
```

- `badge/왼쪽글-오른쪽글-색`이 캡슐 내용과 바탕색을 정합니다. `--`는 글자 안의 하이픈을 뜻합니다
- `static/v1`은 `label` + `message` + `color` + `labelColor`를 따로 전달하므로 긴 글에서 하이픈 이스케이프를 고민하지 않아도 됩니다.
  공백은 `%20`, `/`는 `%2F`, `+`는 `%2B`
- `logo=html5` / `logo=javascript` / `logo=css3`는 Simple Icons에서 가져오며 `logoColor`가 아이콘 색
- `style=for-the-badge`는 큰 둥근 캡슐. `flat` / `flat-square` / `plastic`도 있습니다
- 완전 오프라인으로 쓰려면 반환된 SVG를 `badge-html5.svg`로 저장하고 `![HTML5](badge-html5.svg)` 상대 경로로 바꾸세요
- 워드마크도 마찬가지로 저장소의 `LsCT_logo_clean.svg` 자체가 오프라인 벡터 파일입니다

이 배지는 **README에만 존재**하며 `index.html`이 불러오지 않습니다. "CDN 0 / 업로드 0" 런타임 약속에는 영향이 없습니다.

**i18n 범위**(`12 Languages`의 실제 뜻. 미번역을 번역된 것으로 넘기지 않기 위한 표):

| 내용 | 범위 |
|---|---|
| UI 셸(260개 키: 버튼 / 라벨 / 오류 / 내비게이션) | 12개 언어 전부: 중국어 간체·번체, 영어, 일본어, 한국어, 프랑스어, 독일어, 러시아어, 스페인어, 포르투갈어(BR), 이탈리아어, 인도네시아어 |
| `<details>` 장문 3개, 글꼴 크레딧, 면책 조항 | **6개 언어**: 중 / 영 / 서 / 포 / 이 / 인도네시아어. 일 / 한 / 불 / 독 / 러는 영어로 폴백 |
| 알고리즘 설명 578개(`Multilingual/i18n_algo*.js`) | 8열 유지. es / pt-BR / it / id는 `I18N.algoInfo`에서 영어로 폴백 |
| README 문서 | **4개 언어**: `README.md`(영어 기본), `README_zh-CN.md`, `README_ja-JP.md`, `README_ko-KR.md`. 배지 아래 구분선 다음의 인라인 링크로 전환 |

장문과 알고리즘 설명은 **기계번역하지 않습니다**. 어설픈 번역은 영어 폴백보다 더 오해를 부릅니다. 미번역 폴백 사슬은
"현재 언어 → 영어 → 중국어"이며 `undefined`나 빈 문자열을 렌더링하지 않습니다. 알고리즘명, 모드 약어, 제품 정식 명칭은
12개 언어에서 같은 문자열을 써 공식 문서와 어긋나지 않게 합니다. `ar` / `he` 등 RTL 언어는 `dir`과 레이아웃도 바꿔야 해 별도 작업입니다.

---

## 디렉터리 구성

```
index.html                     주 화면
style.css                      스타일시트
Encryption_and_decryption_logic.js   주 로직 및 알고리즘 레지스트리
crypto_*.js                    분야별 구현(index.html 로드 순서)
b377_*.js                      BLS12-377 페어링 및 hash-to-curve
bls_const.js / pqc_*.js        페어링 상수 및 양자내성 코어
CryptoJS/                      핵심 스크립트(파일마다 AGPL-3.0-only 및 §13 명시)
bundle-*.js                    위 스크립트를 로드 순서대로 병합
version.js / VERSION           버전 단일 진실 공급원
算法清单.txt                   635개 전체 목록(TOTAL|635)
LICENSE                        GNU AGPL v3.0 전문(FSF 공식 .txt 원문, 34,523 B)
THIRD_PARTY_NOTICES.md         제3자 출처 및 라이선스
NOTICE                         저작권 / -only 표기 / LICENSE 검증
testvectors/                   고정된 공식 벡터
t_*.js                         테스트 스크립트(Node 실행)
README.md / README_zh-CN.md / README_ja-JP.md / README_ko-KR.md   4개 언어 문서(배지 아래 인라인 링크로 전환)
```

---

## 감사의 말

- 명세와 테스트 벡터를 공개한 표준화 기관(IETF, NIST, IEEE, 3GPP, BIP)
- 위 오픈소스 암호 라이브러리 개발자들
- 개발은 Laevatian이 주도했고 구현과 검증은 AI와 협업했습니다

Copyright (C) 2026 Laevatain_sky (Laevatian) · 자작 부분은 **AGPL-3.0-only**, 전문은 `LICENSE`.

## 역난독화 파라미터(선택, 보통 비워 둠)

> Lua 난독화는 실행마다 **보조 변수명을 무작위로 변경**합니다(엔진 자체는 검증
> 재현을 위해 결정적 유지). `seed=123` 으로 이전 파일을 재현할 수 있습니다.
> `names=_ovoy` 는 **첫 번째** 보조명만 바꿉니다. 특정 이름은
> `names=_z7nb:_ovoy`, 전부는 `prefix=Foo` 를 쓰세요.

난독화 산출물에서 **복호화**를 누르면 자동 복원됩니다. 파라미터 칸이 필요한 것은 산출물이 잘렸거나,
디코더가 삭제되었거나, 값을 강제로 지정하고 싶을 때뿐입니다:

- `xor=.. xorq=.. xorstep=31 xorpad=2 xoroff=..`(XOR 문자열 풀)
- `iv=165 a=37 b=71`(Chain / Affine), `layers=3 perm=1,4,3,2,5`(Onion / VM)
- `order=0,5,4,1,2,3 start=2 keep=1`(제어 흐름 평탄화 / FSM)
- `names=_jjh7:myA` / `names=myA,myB` / `prefix=Foo`(변수명 지정)
- `report=1 lang=lua`(복원 보고서 첨부, 주석 기호 지정)

런타임 계층은 "압축·이름 변경 후의 등가 소스"까지만 복원되며 원본 입력 파일이 아닙니다. 식별자 대응, 주석,
공백, 원래 블록 구조는 산출물에 보존되지 않습니다. LsCT 자체 산출물만 다루고 산출물 코드를 실행하지 않으며 순수 JS·네트워크 0입니다.

## 변수명 지정(난독화·역난독화 공통)

LsCT 소스 난독화는 `_k64a` / `_z7nb` / `_jjh7` 같은 내부 짧은 이름을 무작위로 만듭니다.
**파라미터 칸**에 아래를 넣으면 원하는 이름으로 바꿀 수 있습니다. 비워 두면 산출물은 원본과 바이트 단위로 동일합니다.

- `names=_z7nb:myCheck,_k64a:myQ` —— `old:new` 정확 매핑
- `names=LaevatainAwA,Laevatain_sky` —— 산출물 안 보조 이름의 등장 순서대로 명명
- `prefix=Laevatain` —— 전부 `Laevatain_1`, `Laevatain_2`, … 로 변경
- `rename=myA,myB` —— 역난독화 측 별칭. 복원 결과의 깨진 지역명 변경(`report=1`에서 `old→new` 확인 가능)

**난독화 항목**에서는 생성 시 곧바로 지정한 이름으로, **역난독화 항목**(`deobf`)에서는 복원 결과의 이름을 일괄 변경합니다.
양쪽이 같은 어휘적으로 안전한 치환을 공유하며, 문자열 리터럴과 주석 안의 같은 이름은 그대로 보존하고 페이로드 바이트는 건드리지 않습니다.
코드 영역의 LsCT 무작위 짧은 이름만 바꾸고 `_Ls*` 고정 디코더 골격과 `_G`/`_VERSION`/`_ENV`는 보호하므로 바꾼 뒤에도 역난독화가 정상 동작합니다.
새 이름은 올바른 Lua 식별자여야 하고, 키워드가 아니어야 하며, 산출물의 기존 식별자와 충돌하거나 서로 중복되면 안 됩니다.
부적격한 것은 건너뜁니다. 순수 JS, 네트워크 0, TS/WASM/CDN 없음, 산출물 코드 미실행.

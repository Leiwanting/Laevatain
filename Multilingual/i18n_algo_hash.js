/* ============================================================
 * LsCT · Laevatain_sky's Cryptography Toolbox
 * Copyright (C) 2026 Laevatain_sky (Laevatian); AI-assisted development.
 *
 * This file is part of LsCT and is licensed under the
 * GNU Affero General Public License, version 3 (AGPL-3.0) ONLY.
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of version 3 of the GNU Affero General Public License
 * as published by the Free Software Foundation.
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * Network use (AGPL-3.0 Section 13): if you modify this program and let
 * users interact with it over a network, you must offer them the
 * Corresponding Source of your modified version.
 *
 * The full text of AGPL-3.0 is in the LICENSE file at the project root.
 * No commercial dual-license is offered at present; see README.md.
 * Third-party components keep their own licenses: see
 * THIRD_PARTY_NOTICES.md.
 * ============================================================ */

/* i18n_algo_hash.js —— 算法说明多语言（第二片：单向哈希）
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ 本片只收录「纯单行、且原文不含【验证】分节」的较短条目。
 *   长篇条目（ctr-drbg / hash-drbg / bcrypt / bip39-seed / ascon-* …）单独一片，
 *   因为它们的 zh-CN 必须与运行期 info 逐字相同（含 \n），混在一起更难维护。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    'md5': ['128 位摘要。', '128 位元摘要。', '128-bit digest.', '128 ビットダイジェスト。',
      '128비트 다이제스트.', 'Condensé de 128 bits.', '128-Bit-Digest.', '128-битный дайджест.'],

    'sha0': ['FIPS 180（1993）最初的 SHA，与 SHA-1 只差消息扩展里省掉的循环左移 1 位。1996 年被 NIST 撤回；1998 年 Chabaud–Joux 碰撞攻击（2^61，后改进到 2^40 量级）已给出全 SHA-0 碰撞。仅供学习/考古。\\n【验证】FreeBSD libmd sha0.ref 官方向量 3/3。',
      'FIPS 180（1993）最初的 SHA，與 SHA-1 只差訊息擴展裡省掉的循環左移 1 位。1996 年被 NIST 撤回；1998 年 Chabaud–Joux 碰撞攻擊（2^61，後改進到 2^40 量級）已給出全 SHA-0 碰撞。僅供學習/考古。\\n【驗證】FreeBSD libmd sha0.ref 官方向量 3/3。',
      'The original FIPS 180 (1993) SHA; it differs from SHA-1 only by the missing 1-bit rotation in the message schedule. Withdrawn by NIST in 1996; Chabaud–Joux (1998) collision attacks (2^61, later ~2^40) produced full SHA-0 collisions. Study/archaeology only.\\n[Verified] 3/3 FreeBSD libmd sha0.ref official vectors.',
      'FIPS 180（1993）の最初の SHA。SHA-1 との違いはメッセージ拡張で 1 ビット回転が省かれている点だけ。1996 年に NIST が撤回。1998 年の Chabaud–Joux 衝突攻撃（2^61、後に 2^40 程度）で完全衝突が示されました。学習・考古学用のみ。\\n【検証】FreeBSD libmd sha0.ref 公式ベクタ 3/3。',
      '1993년 FIPS 180의 최초 SHA. SHA-1과는 메시지 확장에서 1비트 회전이 빠진 것만 다릅니다. 1996년 NIST가 철회; 1998년 Chabaud–Joux 충돌 공격(2^61, 이후 2^40 수준)으로 완전 충돌이 제시되었습니다. 학습/고고학용.\\n[검증] FreeBSD libmd sha0.ref 공식 벡터 3/3.',
      'Le SHA original de FIPS 180 (1993), qui ne diffère de SHA-1 que par la rotation de 1 bit absente dans l’expansion du message. Retiré par le NIST en 1996 ; les attaques de Chabaud–Joux (1998, 2^61 puis ~2^40) ont produit de vraies collisions complètes. Étude/archéologie uniquement.\\n[Vérifié] 3/3 vecteurs officiels FreeBSD libmd sha0.ref.',
      'Der ursprüngliche SHA aus FIPS 180 (1993), der sich von SHA-1 nur durch die fehlende 1-Bit-Rotation in der Nachrichtenexpansion unterscheidet. 1996 vom NIST zurückgezogen; Chabaud–Joux (1998, 2^61, später ~2^40) lieferte volle SHA-0-Kollisionen. Nur für Studium/Archäologie.\\n[Verifiziert] 3/3 offizielle Vektoren FreeBSD libmd sha0.ref.',
      'Исходный SHA из FIPS 180 (1993), отличающийся от SHA-1 только отсутствующим 1-битным вращением в расписании сообщения. Отозван NIST в 1996 г.; атаки Chabaud–Joux (1998, 2^61, затем ~2^40) дали полные коллизии SHA-0. Только для изучения/археологии.\\n[Проверено] 3/3 официальных вектора FreeBSD libmd sha0.ref.'],

    'sha1': ['160 位摘要。', '160 位元摘要。', '160-bit digest.', '160 ビットダイジェスト。',
      '160비트 다이제스트.', 'Condensé de 160 bits.', '160-Bit-Digest.', '160-битный дайджест.'],

    'sha224': ['SHA-2 家族，224 位摘要（纯 JS 实现）。', 'SHA-2 家族，224 位元摘要（純 JS 實作）。',
      'SHA-2 family, 224-bit digest (pure JS implementation).',
      'SHA-2 ファミリ、224 ビットダイジェスト（純 JS 実装）。',
      'SHA-2 계열, 224비트 다이제스트(순수 JS 구현).',
      'Famille SHA-2, condensé de 224 bits (implémentation JS pure).',
      'SHA-2-Familie, 224-Bit-Digest (reine JS-Implementierung).',
      'Семейство SHA-2, 224-битный дайджест (чистая реализация на JS).'],

    'sha256': ['SHA-2 家族，最常用。', 'SHA-2 家族，最常用。',
      'SHA-2 family, the most widely used.', 'SHA-2 ファミリ。最も広く使われます。',
      'SHA-2 계열, 가장 널리 사용됨.', 'Famille SHA-2, la plus utilisée.',
      'SHA-2-Familie, die am häufigsten verwendete.', 'Семейство SHA-2, самый распространённый.'],

    'sha384': ['SHA-2 家族。', 'SHA-2 家族。', 'SHA-2 family.', 'SHA-2 ファミリ。',
      'SHA-2 계열.', 'Famille SHA-2.', 'SHA-2-Familie.', 'Семейство SHA-2.'],

    'sha512': ['SHA-2 家族。', 'SHA-2 家族。', 'SHA-2 family.', 'SHA-2 ファミリ。',
      'SHA-2 계열.', 'Famille SHA-2.', 'SHA-2-Familie.', 'Семейство SHA-2.'],

    'sha3-224': ['FIPS 202 的 SHA-3 224 位变体，rate=144。', 'FIPS 202 的 SHA-3 224 位元變體，rate=144。',
      'SHA-3 224-bit variant from FIPS 202, rate = 144.',
      'FIPS 202 の SHA-3 224 ビット変種、rate=144。',
      'FIPS 202의 SHA-3 224비트 변형, rate=144.',
      'Variante SHA-3 224 bits de la FIPS 202, taux = 144.',
      'SHA-3-224-Bit-Variante aus FIPS 202, Rate = 144.',
      'Вариант SHA-3 на 224 бита из FIPS 202, rate = 144.'],

    'sha3-256': ['Keccak 标准，纯 JS 实现。', 'Keccak 標準，純 JS 實作。',
      'Keccak standard, pure JS implementation.', 'Keccak 標準、純 JS 実装。',
      'Keccak 표준, 순수 JS 구현.', 'Standard Keccak, implémentation JS pure.',
      'Keccak-Standard, reine JS-Implementierung.', 'Стандарт Keccak, чистая реализация на JS.'],

    'sha3-384': ['FIPS 202 的 SHA-3 384 位变体，rate=104。', 'FIPS 202 的 SHA-3 384 位元變體，rate=104。',
      'SHA-3 384-bit variant from FIPS 202, rate = 104.',
      'FIPS 202 の SHA-3 384 ビット変種、rate=104。',
      'FIPS 202의 SHA-3 384비트 변형, rate=104.',
      'Variante SHA-3 384 bits de la FIPS 202, taux = 104.',
      'SHA-3-384-Bit-Variante aus FIPS 202, Rate = 104.',
      'Вариант SHA-3 на 384 бита из FIPS 202, rate = 104.'],

    'sha3-512': ['Keccak 标准，纯 JS 实现。', 'Keccak 標準，純 JS 實作。',
      'Keccak standard, pure JS implementation.', 'Keccak 標準、純 JS 実装。',
      'Keccak 표준, 순수 JS 구현.', 'Standard Keccak, implémentation JS pure.',
      'Keccak-Standard, reine JS-Implementierung.', 'Стандарт Keccak, чистая реализация на JS.'],

    'blake2s': ['纯 JS 实现。', '純 JS 實作。', 'Pure JS implementation.', '純 JS 実装。',
      '순수 JS 구현.', 'Implémentation JS pure.', 'Reine JS-Implementierung.',
      'Чистая реализация на JS.'],

    'sm3': ['中国商用哈希标准。', '中國商用雜湊標準。',
      'The Chinese commercial hash standard.', '中国の商用ハッシュ標準。',
      '중국 상용 해시 표준.', 'Standard de hachage commercial chinois.',
      'Chinesischer kommerzieller Hash-Standard.', 'Китайский коммерческий стандарт хеширования.'],

    'blake2b': ['BLAKE2b（RFC 7693），比 SHA-2 更快且安全性更强，默认输出 64 字节。',
      'BLAKE2b（RFC 7693），比 SHA-2 更快且安全性更強，預設輸出 64 位元組。',
      'BLAKE2b (RFC 7693): faster than SHA-2 with a stronger security margin; outputs 64 bytes by default.',
      'BLAKE2b（RFC 7693）。SHA-2 より高速で安全性も高く、既定の出力は 64 バイト。',
      'BLAKE2b(RFC 7693). SHA-2보다 빠르고 안전성이 높으며 기본 출력은 64바이트.',
      'BLAKE2b (RFC 7693) : plus rapide que SHA-2 et à marge de sécurité plus élevée ; sortie de 64 octets par défaut.',
      'BLAKE2b (RFC 7693): schneller als SHA-2 mit höherer Sicherheitsmarge; Ausgabe standardmäßig 64 Bytes.',
      'BLAKE2b (RFC 7693): быстрее SHA-2 и с более высоким запасом прочности; по умолчанию выводит 64 байта.'],

    'ripemd160': ['160 位摘要，比特币地址生成中使用（与 SHA-256 串联）。',
      '160 位元摘要，用於比特幣地址產生（與 SHA-256 串聯）。',
      '160-bit digest, used in Bitcoin address generation (chained with SHA-256).',
      '160 ビットダイジェスト。Bitcoin アドレスの生成で使用（SHA-256 と連結）。',
      '160비트 다이제스트, 비트코인 주소 생성에 사용(SHA-256과 연결).',
      'Condensé de 160 bits, utilisé dans la génération d’adresses Bitcoin (concaténé avec SHA-256).',
      '160-Bit-Digest, verwendet bei der Bitcoin-Adressgenerierung (mit SHA-256 verkettet).',
      '160-битный дайджест, используется при генерации адресов Bitcoin (в связке с SHA-256).'],

    'hmac': ['密钥化哈希，用于验证消息完整性与真实性。输入为待认证消息。',
      '金鑰化雜湊，用於驗證訊息完整性與真實性。輸入為待認證訊息。',
      'Keyed hash used to verify message integrity and authenticity. The input is the message to authenticate.',
      '鍵付きハッシュ。メッセージの完全性と真正性の検証に使います。入力は認証対象のメッセージ。',
      '키를 사용한 해시로 메시지 무결성과 신뢰성을 검증합니다. 입력은 인증할 메시지.',
      'Hachage à clé servant à vérifier l’intégrité et l’authenticité d’un message. L’entrée est le message à authentifier.',
      'Schlüsselbasierter Hash zur Prüfung von Integrität und Authentizität. Die Eingabe ist die zu authentifizierende Nachricht.',
      'Хеш с ключом для проверки целостности и подлинности сообщения. На входе — сообщение для аутентификации.'],

    'pbkdf2': ['口令派生密钥（PBKDF2-HMAC-SHA256）。输入栏填口令，输出 32 字节派生密钥。',
      '密碼衍生金鑰（PBKDF2-HMAC-SHA256）。輸入欄填密碼，輸出 32 位元組衍生金鑰。',
      'Password-based key derivation (PBKDF2-HMAC-SHA256). Enter the password in the input field; outputs a 32-byte derived key.',
      'パスワード由来の鍵派生（PBKDF2-HMAC-SHA256）。入力欄にパスワードを記入し、32 バイトの派生鍵を出力。',
      '비밀번호 기반 키 유도(PBKDF2-HMAC-SHA256). 입력란에 비밀번호를 넣고 32바이트 파생 키를 출력.',
      'Dérivation de clé à partir d’un mot de passe (PBKDF2-HMAC-SHA256). Saisissez le mot de passe ; sortie : clé dérivée de 32 octets.',
      'Passwortbasierte Schlüsselableitung (PBKDF2-HMAC-SHA256). Passwort ins Eingabefeld; Ausgabe: 32 Byte abgeleiteter Schlüssel.',
      'Выработка ключа из пароля (PBKDF2-HMAC-SHA256). Введите пароль; выводится производный ключ длиной 32 байта.'],

    'hkdf': ['HKDF-SHA256（RFC 5869）。输入栏填原始密钥材料 IKM，输出派生的密钥。',
      'HKDF-SHA256（RFC 5869）。輸入欄填原始金鑰材料 IKM，輸出衍生的金鑰。',
      'HKDF-SHA256 (RFC 5869). Enter the input keying material (IKM) in the input field; outputs the derived key.',
      'HKDF-SHA256（RFC 5869）。入力欄に元の鍵材料 IKM を記入し、派生鍵を出力。',
      'HKDF-SHA256(RFC 5869). 입력란에 원시 키 재료 IKM을 넣고 파생 키를 출력.',
      'HKDF-SHA256 (RFC 5869). Saisissez le matériel de clé d’entrée (IKM) ; sortie : la clé dérivée.',
      'HKDF-SHA256 (RFC 5869). Eingabe des Schlüsselmaterials (IKM); Ausgabe des abgeleiteten Schlüssels.',
      'HKDF-SHA256 (RFC 5869). Введите исходный ключевой материал IKM; выводится производный ключ.'],

    'scrypt': ['抗 ASIC 的内存困难型口令派生函数（RFC 7914）。N 越大越慢越安全；为免卡死，浏览器上限 N=32768。',
      '抗 ASIC 的記憶體困難型密碼衍生函數（RFC 7914）。N 越大越慢越安全；為避免卡死，瀏覽器上限 N=32768。',
      'An ASIC-resistant, memory-hard password derivation function (RFC 7914). Larger N is slower and safer; to avoid freezing the browser, N is capped at 32768.',
      'ASIC 耐性のあるメモリハードなパスワード派生関数（RFC 7914）。N が大きいほど遅く安全。フリーズ防止のためブラウザでは N=32768 が上限。',
      'ASIC 저항성 메모리 하드 비밀번호 유도 함수(RFC 7914). N이 클수록 느리고 안전하며, 브라우저 멈춤 방지를 위해 상한은 N=32768.',
      'Fonction de dérivation de mot de passe à mémoire dure, résistante aux ASIC (RFC 7914). Plus N est grand, plus c’est lent et sûr ; pour éviter tout blocage, N est plafonné à 32768 dans le navigateur.',
      'ASIC-resistente, speicherharte Passwort-Ableitungsfunktion (RFC 7914). Größeres N ist langsamer und sicherer; um ein Einfrieren zu vermeiden, ist N im Browser auf 32768 begrenzt.',
      'Устойчивая к ASIC функция выработки ключа из пароля с высокой требовательностью к памяти (RFC 7914). Чем больше N, тем медленнее и безопаснее; чтобы не заблокировать браузер, N ограничен значением 32768.'],

    'streebog256': ['俄罗斯国家标准哈希 GOST R 34.11-2012，256 位摘要。常量表由 gostcrypto 权威实现导出。',
      '俄羅斯國家標準雜湊 GOST R 34.11-2012，256 位元摘要。常數表由 gostcrypto 權威實作匯出。',
      'The Russian national standard hash GOST R 34.11-2012, 256-bit digest. Constant tables are exported from the authoritative gostcrypto implementation.',
      'ロシア国家標準ハッシュ GOST R 34.11-2012、256 ビットダイジェスト。定数表は gostcrypto の権威ある実装から書き出し。',
      '러시아 국가 표준 해시 GOST R 34.11-2012, 256비트 다이제스트. 상수 표는 gostcrypto 권위 구현에서 내보냄.',
      'Hachage standard national russe GOST R 34.11-2012, condensé de 256 bits. Les tables de constantes proviennent de l’implémentation de référence gostcrypto.',
      'Russischer nationaler Standard-Hash GOST R 34.11-2012, 256-Bit-Digest. Konstantentabellen aus der maßgeblichen Implementierung gostcrypto exportiert.',
      'Российский национальный стандарт хеширования GOST R 34.11-2012, 256-битный дайджест. Таблицы констант экспортированы из авторитетной реализации gostcrypto.'],

    'streebog512': ['俄罗斯国家标准哈希 GOST R 34.11-2012，512 位摘要。',
      '俄羅斯國家標準雜湊 GOST R 34.11-2012，512 位元摘要。',
      'The Russian national standard hash GOST R 34.11-2012, 512-bit digest.',
      'ロシア国家標準ハッシュ GOST R 34.11-2012、512 ビットダイジェスト。',
      '러시아 국가 표준 해시 GOST R 34.11-2012, 512비트 다이제스트.',
      'Hachage standard national russe GOST R 34.11-2012, condensé de 512 bits.',
      'Russischer nationaler Standard-Hash GOST R 34.11-2012, 512-Bit-Digest.',
      'Российский национальный стандарт хеширования GOST R 34.11-2012, 512-битный дайджест.'],

    'shake128': ['SHA-3 家族的可扩展输出函数（XOF），可输出任意长度。',
      'SHA-3 家族的可擴展輸出函數（XOF），可輸出任意長度。',
      'An extendable-output function (XOF) of the SHA-3 family; output length is arbitrary.',
      'SHA-3 ファミリの拡張可能出力関数（XOF）。任意の長さを出力できます。',
      'SHA-3 계열의 확장 가능 출력 함수(XOF), 임의 길이 출력 가능.',
      'Fonction à sortie extensible (XOF) de la famille SHA-3 ; la longueur de sortie est arbitraire.',
      'Erweiterbare Ausgabefunktion (XOF) der SHA-3-Familie; die Ausgabelänge ist beliebig.',
      'Функция с расширяемым выходом (XOF) семейства SHA-3; длина вывода произвольна.'],

    'shake256': ['SHA-3 家族的可扩展输出函数（XOF），强度高于 SHAKE128。',
      'SHA-3 家族的可擴展輸出函數（XOF），強度高於 SHAKE128。',
      'An extendable-output function (XOF) of the SHA-3 family; stronger than SHAKE128.',
      'SHA-3 ファミリの拡張可能出力関数（XOF）。SHAKE128 より強度が高い。',
      'SHA-3 계열의 확장 가능 출력 함수(XOF), SHAKE128보다 강도 높음.',
      'Fonction à sortie extensible (XOF) de la famille SHA-3 ; plus forte que SHAKE128.',
      'Erweiterbare Ausgabefunktion (XOF) der SHA-3-Familie; stärker als SHAKE128.',
      'Функция с расширяемым выходом (XOF) семейства SHA-3; сильнее SHAKE128.'],

    'cshake128': ['NIST SP 800-185 的可定制 XOF。输入栏填消息，密钥栏填定制串 S，参数栏填输出字节数。',
      'NIST SP 800-185 的可定制 XOF。輸入欄填訊息，金鑰欄填定制串 S，參數欄填輸出位元組數。',
      'A customizable XOF from NIST SP 800-185. Enter the message in the input field, the customization string S in the key field, and the output byte count in the parameters field.',
      'NIST SP 800-185 のカスタマイズ可能な XOF。入力欄にメッセージ、鍵欄にカスタマイズ文字列 S、パラメータ欄に出力バイト数を記入。',
      'NIST SP 800-185의 커스터마이즈 가능한 XOF. 입력란에 메시지, 키란에 커스터마이징 문자열 S, 파라미터에 출력 바이트 수.',
      'XOF personnalisable de NIST SP 800-185. Message dans le champ de saisie, chaîne de personnalisation S dans le champ clé, nombre d’octets de sortie dans les paramètres.',
      'Anpassbares XOF aus NIST SP 800-185. Nachricht ins Eingabefeld, Anpassungsstring S ins Schlüsselfeld, Ausgabebytezahl ins Parameterfeld.',
      'Настраиваемый XOF из NIST SP 800-185. Сообщение — в поле ввода, строка настройки S — в поле ключа, число байт вывода — в поле параметров.'],

    'cshake256': ['NIST SP 800-185 的可定制 XOF，强度高于 cSHAKE128。',
      'NIST SP 800-185 的可定制 XOF，強度高於 cSHAKE128。',
      'A customizable XOF from NIST SP 800-185; stronger than cSHAKE128.',
      'NIST SP 800-185 のカスタマイズ可能な XOF。cSHAKE128 より強度が高い。',
      'NIST SP 800-185의 커스터마이즈 가능한 XOF, cSHAKE128보다 강도 높음.',
      'XOF personnalisable de NIST SP 800-185 ; plus forte que cSHAKE128.',
      'Anpassbares XOF aus NIST SP 800-185; stärker als cSHAKE128.',
      'Настраиваемый XOF из NIST SP 800-185; сильнее cSHAKE128.'],

    'cmac': ['基于分组密码的 MAC（NIST SP 800-38B），适合只有 AES 硬件加速的场景。输入栏填消息。',
      '基於分組密碼的 MAC（NIST SP 800-38B），適合只有 AES 硬體加速的場景。輸入欄填訊息。',
      'A block-cipher-based MAC (NIST SP 800-38B), suited to environments where only AES hardware acceleration is available. Enter the message in the input field.',
      'ブロック暗号ベースの MAC（NIST SP 800-38B）。AES ハードウェアアクセラレーションしか無い環境に適します。入力欄にメッセージ。',
      '블록 암호 기반 MAC(NIST SP 800-38B), AES 하드웨어 가속만 있는 환경에 적합. 입력란에 메시지.',
      'MAC basé sur un chiffrement par blocs (NIST SP 800-38B), adapté aux environnements ne disposant que de l’accélération matérielle AES. Message dans le champ de saisie.',
      'Blockchiffre-basierter MAC (NIST SP 800-38B), geeignet für Umgebungen mit nur AES-Hardwarebeschleunigung. Nachricht ins Eingabefeld.',
      'MAC на основе блочного шифра (NIST SP 800-38B), подходит для сред, где доступно только аппаратное ускорение AES. Сообщение — в поле ввода.'],

    'kmac128': ['NIST SP 800-185 的 Keccak MAC，带密钥与定制串，比 HMAC 更适合作为 KDF。输入栏填消息。',
      'NIST SP 800-185 的 Keccak MAC，帶金鑰與定制串，比 HMAC 更適合當作 KDF。輸入欄填訊息。',
      'A Keccak MAC from NIST SP 800-185, with key and customization string; better suited than HMAC as a KDF. Enter the message in the input field.',
      'NIST SP 800-185 の Keccak MAC。鍵とカスタマイズ文字列を持ち、KDF として HMAC より適します。入力欄にメッセージ。',
      'NIST SP 800-185의 Keccak MAC, 키와 커스터마이징 문자열 포함, KDF로는 HMAC보다 적합. 입력란에 메시지.',
      'MAC Keccak de NIST SP 800-185, avec clé et chaîne de personnalisation ; mieux adapté que HMAC comme KDF. Message dans le champ de saisie.',
      'Keccak-MAC aus NIST SP 800-185, mit Schlüssel und Anpassungsstring; als KDF besser geeignet als HMAC. Nachricht ins Eingabefeld.',
      'Keccak-MAC из NIST SP 800-185, с ключом и строкой настройки; в качестве KDF подходит лучше, чем HMAC. Сообщение — в поле ввода.'],

    'kmac256': ['NIST SP 800-185 的 Keccak MAC，强度高于 KMAC128。输入栏填消息。',
      'NIST SP 800-185 的 Keccak MAC，強度高於 KMAC128。輸入欄填訊息。',
      'A Keccak MAC from NIST SP 800-185; stronger than KMAC128. Enter the message in the input field.',
      'NIST SP 800-185 の Keccak MAC。KMAC128 より強度が高い。入力欄にメッセージ。',
      'NIST SP 800-185의 Keccak MAC, KMAC128보다 강도 높음. 입력란에 메시지.',
      'MAC Keccak de NIST SP 800-185 ; plus fort que KMAC128. Message dans le champ de saisie.',
      'Keccak-MAC aus NIST SP 800-185; stärker als KMAC128. Nachricht ins Eingabefeld.',
      'Keccak-MAC из NIST SP 800-185; сильнее KMAC128. Сообщение — в поле ввода.'],

    'poly1305': ['RFC 8439 的一次性 MAC，速度极快。输入栏填消息，密钥栏填 32 字节密钥（64 位 Hex）。注意：同一密钥绝对不能重复使用。',
      'RFC 8439 的一次性 MAC，速度極快。輸入欄填訊息，金鑰欄填 32 位元組金鑰（64 位 Hex）。注意：同一金鑰絕對不能重複使用。',
      'A one-time MAC from RFC 8439, extremely fast. Enter the message in the input field and the 32-byte key (64 hex digits) in the key field. Warning: never reuse the same key.',
      'RFC 8439 のワンタイム MAC。非常に高速。入力欄にメッセージ、鍵欄に 32 バイト鍵（64 桁の Hex）。注意：同じ鍵は絶対に再利用しないでください。',
      'RFC 8439의 일회용 MAC, 매우 빠름. 입력란에 메시지, 키란에 32바이트 키(64자리 Hex). 주의: 같은 키를 절대 재사용하지 마세요.',
      'MAC à usage unique de la RFC 8439, extrêmement rapide. Message dans le champ de saisie, clé de 32 octets (64 chiffres hex) dans le champ clé. Attention : ne jamais réutiliser la même clé.',
      'Einmal-MAC aus RFC 8439, extrem schnell. Nachricht ins Eingabefeld, 32-Byte-Schlüssel (64 Hex-Zeichen) ins Schlüsselfeld. Achtung: denselben Schlüssel niemals wiederverwenden.',
      'Одноразовый MAC из RFC 8439, очень быстрый. Сообщение — в поле ввода, 32-байтовый ключ (64 hex-символа) — в поле ключа. Внимание: один и тот же ключ нельзя использовать повторно.'],

    'md4': ['RFC 1320，128 位摘要。已严重不安全（可在数秒内构造碰撞），仅供兼容旧系统或学习使用，不要用于任何安全场景。',
      'RFC 1320，128 位元摘要。已嚴重不安全（可在數秒內構造碰撞），僅供相容舊系統或學習使用，不要用於任何安全場景。',
      'RFC 1320, 128-bit digest. Seriously insecure (collisions can be constructed within seconds); provided only for compatibility with legacy systems or for study. Do not use in any security context.',
      'RFC 1320、128 ビットダイジェスト。深刻な脆弱性あり（数秒で衝突を構成可能）。旧システムとの互換や学習用のみ。いかなるセキュリティ用途にも使わないでください。',
      'RFC 1320, 128비트 다이제스트. 심각하게 안전하지 않음(수 초 내 충돌 구성 가능). 구형 시스템 호환 또는 학습용으로만 제공. 어떤 보안 상황에서도 사용하지 마세요.',
      'RFC 1320, condensé de 128 bits. Gravement non sûr (collisions constructibles en quelques secondes) ; fourni uniquement pour la compatibilité avec d’anciens systèmes ou l’étude. Ne pas utiliser dans un contexte de sécurité.',
      'RFC 1320, 128-Bit-Digest. Ernsthafte Sicherheitsmängel (Kollisionen in Sekunden konstruierbar); nur für Kompatibilität mit Altsystemen oder zum Lernen. In keinem Sicherheitskontext verwenden.',
      'RFC 1320, 128-битный дайджест. Серьёзно небезопасен (коллизии строятся за секунды); предоставлен только для совместимости со старыми системами или для изучения. Не используйте в каких-либо целях безопасности.'],

    'sha512-224': ['FIPS 180-4 定义的 SHA-512 截短变体，224 位摘要。在 64 位平台上比 SHA-224 更快，且抗长度扩展攻击。',
      'FIPS 180-4 定義的 SHA-512 截短變體，224 位元摘要。在 64 位元平台上比 SHA-224 更快，且抗長度擴展攻擊。',
      'The truncated SHA-512 variant defined in FIPS 180-4, 224-bit digest. Faster than SHA-224 on 64-bit platforms, and resistant to length-extension attacks.',
      'FIPS 180-4 で定義された SHA-512 の切り詰め変種、224 ビットダイジェスト。64 ビット環境では SHA-224 より高速で、長さ拡張攻撃にも強い。',
      'FIPS 180-4에 정의된 SHA-512 단축 변형, 224비트 다이제스트. 64비트 플랫폼에서 SHA-224보다 빠르며 길이 확장 공격에 강함.',
      'Variante tronquée de SHA-512 définie par FIPS 180-4, condensé de 224 bits. Plus rapide que SHA-224 sur les plateformes 64 bits et résistante aux attaques par extension de longueur.',
      'Die in FIPS 180-4 definierte gekürzte SHA-512-Variante, 224-Bit-Digest. Auf 64-Bit-Plattformen schneller als SHA-224 und resistent gegen Längenerweiterungsangriffe.',
      'Усечённый вариант SHA-512, определённый в FIPS 180-4, 224-битный дайджест. На 64-битных платформах быстрее SHA-224 и устойчив к атакам расширения длины.'],

    'sha512-256': ['FIPS 180-4 定义的 SHA-512 截短变体，256 位摘要。64 位平台上比 SHA-256 更快，抗长度扩展攻击。',
      'FIPS 180-4 定義的 SHA-512 截短變體，256 位元摘要。64 位元平台上比 SHA-256 更快，抗長度擴展攻擊。',
      'The truncated SHA-512 variant defined in FIPS 180-4, 256-bit digest. Faster than SHA-256 on 64-bit platforms, and resistant to length-extension attacks.',
      'FIPS 180-4 で定義された SHA-512 の切り詰め変種、256 ビットダイジェスト。64 ビット環境では SHA-256 より高速で、長さ拡張攻撃に強い。',
      'FIPS 180-4에 정의된 SHA-512 단축 변형, 256비트 다이제스트. 64비트 플랫폼에서 SHA-256보다 빠르며 길이 확장 공격에 강함.',
      'Variante tronquée de SHA-512 définie par FIPS 180-4, condensé de 256 bits. Plus rapide que SHA-256 sur les plateformes 64 bits et résistante aux attaques par extension de longueur.',
      'Die in FIPS 180-4 definierte gekürzte SHA-512-Variante, 256-Bit-Digest. Auf 64-Bit-Plattformen schneller als SHA-256 und resistent gegen Längenerweiterungsangriffe.',
      'Усечённый вариант SHA-512, определённый в FIPS 180-4, 256-битный дайджест. На 64-битных платформах быстрее SHA-256 и устойчив к атакам расширения длины.'],

    'argon2id': ['推荐默认：前一半抗侧信道、后一半抗 GPU。RFC 9106 内存硬 KDF，抗 ASIC/GPU 暴力破解，强于 PBKDF2 与 scrypt。',
      '建議預設：前一半抗側通道、後一半抗 GPU。RFC 9106 記憶體硬 KDF，抗 ASIC/GPU 暴力破解，強於 PBKDF2 與 scrypt。',
      'Recommended default: the first half resists side channels, the second half resists GPUs. A memory-hard KDF from RFC 9106, resistant to ASIC/GPU brute force and stronger than PBKDF2 and scrypt.',
      '推奨の既定値：前半はサイドチャネル耐性、後半は GPU 耐性。RFC 9106 のメモリハード KDF。ASIC/GPU の総当たりに強く、PBKDF2 や scrypt より強力。',
      '권장 기본값: 전반부는 부채널 저항, 후반부는 GPU 저항. RFC 9106 메모리 하드 KDF, ASIC/GPU 무차별 대입에 강하며 PBKDF2와 scrypt보다 강함.',
      'Valeur par défaut recommandée : la première moitié résiste aux canaux auxiliaires, la seconde aux GPU. KDF à mémoire dure de la RFC 9106, résistant à la force brute ASIC/GPU, plus fort que PBKDF2 et scrypt.',
      'Empfohlene Voreinstellung: die erste Hälfte widersteht Seitenkanälen, die zweite GPUs. Speicherhartes KDF aus RFC 9106, resistent gegen ASIC/GPU-Brute-Force und stärker als PBKDF2 und scrypt.',
      'Рекомендуемый вариант по умолчанию: первая половина устойчива к сторонним каналам, вторая — к GPU. Требовательная к памяти функция выработки ключа из RFC 9106, устойчива к перебору на ASIC/GPU, сильнее PBKDF2 и scrypt.'],

    'argon2i': ['数据无关访问，抗侧信道攻击。RFC 9106 内存硬 KDF，抗 ASIC/GPU 暴力破解，强于 PBKDF2 与 scrypt。',
      '資料無關存取，抗側通道攻擊。RFC 9106 記憶體硬 KDF，抗 ASIC/GPU 暴力破解，強於 PBKDF2 與 scrypt。',
      'Data-independent access, resistant to side-channel attacks. A memory-hard KDF from RFC 9106, resistant to ASIC/GPU brute force and stronger than PBKDF2 and scrypt.',
      'データ依存のないアクセスでサイドチャネル攻撃に強い。RFC 9106 のメモリハード KDF。ASIC/GPU の総当たりに強く、PBKDF2 や scrypt より強力。',
      '데이터 독립적 접근으로 부채널 공격에 강함. RFC 9106 메모리 하드 KDF, ASIC/GPU 무차별 대입에 강하며 PBKDF2와 scrypt보다 강함.',
      'Accès indépendant des données, résistant aux attaques par canal auxiliaire. KDF à mémoire dure de la RFC 9106, résistant à la force brute ASIC/GPU, plus fort que PBKDF2 et scrypt.',
      'Datenunabhängiger Zugriff, resistent gegen Seitenkanalangriffe. Speicherhartes KDF aus RFC 9106, resistent gegen ASIC/GPU-Brute-Force und stärker als PBKDF2 und scrypt.',
      'Доступ, не зависящий от данных, устойчив к атакам по сторонним каналам. Требовательная к памяти функция выработки ключа из RFC 9106, устойчива к перебору на ASIC/GPU, сильнее PBKDF2 и scrypt.'],

    'argon2d': ['数据相关访问，抗 GPU 破解最强。RFC 9106 内存硬 KDF，抗 ASIC/GPU 暴力破解，强于 PBKDF2 与 scrypt。',
      '資料相關存取，抗 GPU 破解最強。RFC 9106 記憶體硬 KDF，抗 ASIC/GPU 暴力破解，強於 PBKDF2 與 scrypt。',
      'Data-dependent access, strongest against GPU cracking. A memory-hard KDF from RFC 9106, resistant to ASIC/GPU brute force and stronger than PBKDF2 and scrypt.',
      'データ依存のアクセスで GPU 攻撃に最も強い。RFC 9106 のメモリハード KDF。ASIC/GPU の総当たりに強く、PBKDF2 や scrypt より強力。',
      '데이터 종속적 접근으로 GPU 크래킹에 가장 강함. RFC 9106 메모리 하드 KDF, ASIC/GPU 무차별 대입에 강하며 PBKDF2와 scrypt보다 강함.',
      'Accès dépendant des données, le plus résistant au cassage par GPU. KDF à mémoire dure de la RFC 9106, résistant à la force brute ASIC/GPU, plus fort que PBKDF2 et scrypt.',
      'Datenabhängiger Zugriff, am stärksten gegen GPU-Cracking. Speicherhartes KDF aus RFC 9106, resistent gegen ASIC/GPU-Brute-Force und stärker als PBKDF2 und scrypt.',
      'Доступ, зависящий от данных, наиболее устойчив к взлому на GPU. Требовательная к памяти функция выработки ключа из RFC 9106, устойчива к перебору на ASIC/GPU, сильнее PBKDF2 и scrypt.'],

    'whirlpool': ['Whirlpool-512 摘要算法（ISO/IEC 10118-3），设计者 Rijmen 与 Barreto。\n【验证】ISO/NESSIE 官方向量 10/10（含一百万次字母 a）。',
      'Whirlpool-512 摘要演算法（ISO/IEC 10118-3），設計者 Rijmen 與 Barreto。\n【驗證】ISO/NESSIE 官方向量 10/10（含一百萬次字母 a）。',
      'The Whirlpool-512 digest algorithm (ISO/IEC 10118-3), designed by Rijmen and Barreto.\n[Verified] ISO/NESSIE official vectors 10/10 (including one million repetitions of the letter a).',
      'Whirlpool-512 ダイジェストアルゴリズム（ISO/IEC 10118-3）。設計者は Rijmen と Barreto。\n【検証】ISO/NESSIE 官方向量 10/10（文字 a の 100 万回繰り返しを含む）。',
      'Whirlpool-512 다이제스트 알고리즘(ISO/IEC 10118-3), 설계자 Rijmen과 Barreto.\n【검증】ISO/NESSIE 공식 벡터 10/10(문자 a 백만 회 포함).',
      'Algorithme de condensé Whirlpool-512 (ISO/IEC 10118-3), conçu par Rijmen et Barreto.\n[Vérifié] Vecteurs officiels ISO/NESSIE 10/10 (y compris un million de répétitions de la lettre a).',
      'Whirlpool-512-Digest-Algorithmus (ISO/IEC 10118-3), entworfen von Rijmen und Barreto.\n[Verifiziert] Offizielle ISO/NESSIE-Vektoren 10/10 (einschließlich einer Million Wiederholungen des Buchstabens a).',
      'Алгоритм дайджеста Whirlpool-512 (ISO/IEC 10118-3), разработан Рейменом и Баррето.\n[Проверено] Официальные векторы ISO/NESSIE 10/10 (включая миллион повторений буквы a).'],

    'siphash-24': ['SipHash-2-4 带密钥伪随机函数，用于哈希表防碰撞（Python/Rust/Redis 同款）。16 字节密钥 + 消息 → 64 位摘要。它不是加密哈希，不能替代 SHA-256。',
      'SipHash-2-4 帶金鑰偽隨機函數，用於雜湊表防碰撞（Python/Rust/Redis 同款）。16 位元組金鑰 + 訊息 → 64 位元摘要。它不是加密雜湊，不能取代 SHA-256。',
      'SipHash-2-4, a keyed pseudorandom function used to protect hash tables against collisions (the same one used by Python/Rust/Redis). 16-byte key + message → 64-bit digest. It is not a cryptographic hash and cannot replace SHA-256.',
      'SipHash-2-4 は鍵付き疑似ランダム関数。ハッシュテーブルの衝突対策に使われます（Python/Rust/Redis と同じ方式）。16 バイト鍵 + メッセージ → 64 ビットダイジェスト。暗号学的ハッシュではないため SHA-256 の代替にはなりません。',
      'SipHash-2-4 키 기반 의사난수 함수, 해시 테이블 충돌 방지용(Python/Rust/Redis와 동일). 16바이트 키 + 메시지 → 64비트 다이제스트. 암호화 해시가 아니므로 SHA-256을 대체할 수 없습니다.',
      'SipHash-2-4, fonction pseudo-aléatoire à clé protégeant les tables de hachage contre les collisions (la même que Python/Rust/Redis). Clé de 16 octets + message → condensé de 64 bits. Ce n’est pas un hachage cryptographique et ne remplace pas SHA-256.',
      'SipHash-2-4, eine schlüsselbasierte pseudozufällige Funktion zum Schutz von Hashtabellen vor Kollisionen (dieselbe wie in Python/Rust/Redis). 16-Byte-Schlüssel + Nachricht → 64-Bit-Digest. Es ist kein kryptografischer Hash und kann SHA-256 nicht ersetzen.',
      'SipHash-2-4 — псевдослучайная функция с ключом для защиты хеш-таблиц от коллизий (та же, что в Python/Rust/Redis). 16-байтовый ключ + сообщение → 64-битный дайджест. Это не криптографический хеш, он не заменяет SHA-256.'],

    'siphash-13': ['SipHash-1-3：压缩 1 轮、终结 3 轮，比 2-4 快约一倍，安全性略低（仍远高于普通非加密哈希）。适合对延迟极敏感的场景。',
      'SipHash-1-3：壓縮 1 輪、終結 3 輪，比 2-4 快約一倍，安全性略低（仍遠高於一般非加密雜湊）。適合對延遲極敏感的場景。',
      'SipHash-1-3: 1 compression round and 3 finalization rounds, about twice as fast as 2-4, with slightly lower security (still far above ordinary non-cryptographic hashes). Suited to highly latency-sensitive scenarios.',
      'SipHash-1-3：圧縮 1 ラウンド、最終化 3 ラウンド。2-4 の約 2 倍高速で、安全性はやや低い（それでも通常の非暗号ハッシュよりはるかに高い）。遅延に極めて敏感な場面向け。',
      'SipHash-1-3: 압축 1라운드, 종료 3라운드, 2-4보다 약 2배 빠르며 보안성은 약간 낮음(여전히 일반 비암호 해시보다 훨씬 높음). 지연에 매우 민감한 환경에 적합.',
      'SipHash-1-3 : 1 tour de compression et 3 tours de finalisation, environ deux fois plus rapide que 2-4, sécurité légèrement inférieure (tout de même bien supérieure aux hachages non cryptographiques courants). Adapté aux scénarios très sensibles à la latence.',
      'SipHash-1-3: 1 Kompressionsrunde und 3 Finalisierungsrunden, etwa doppelt so schnell wie 2-4, mit etwas geringerer Sicherheit (immer noch weit über gewöhnlichen nicht-kryptografischen Hashes). Geeignet für sehr latenzempfindliche Szenarien.',
      'SipHash-1-3: 1 раунд сжатия и 3 раунда финализации, примерно вдвое быстрее 2-4, с немного меньшей безопасностью (всё ещё значительно выше обычных некриптографических хешей). Подходит для сценариев, крайне чувствительных к задержке.'],

    'tiger160': ['Tiger 的 160 位截断版本（取前 20 字节），3 轮。\n【验证】Botan tiger.vec 官方向量 2/2（Tiger(20,3)）。',
      'Tiger 的 160 位元截斷版本（取前 20 位元組），3 輪。\n【驗證】Botan tiger.vec 官方向量 2/2（Tiger(20,3)）。',
      'The 160-bit truncated version of Tiger (first 20 bytes), 3 rounds.\n[Verified] Botan tiger.vec official vectors 2/2 (Tiger(20,3)).',
      'Tiger の 160 ビット切り詰め版（先頭 20 バイト）、3 ラウンド。\n【検証】Botan tiger.vec 官方向量 2/2（Tiger(20,3)）。',
      'Tiger의 160비트 단축 버전(앞 20바이트), 3라운드.\n【검증】Botan tiger.vec 공식 벡터 2/2(Tiger(20,3)).',
      'Version tronquée de Tiger à 160 bits (20 premiers octets), 3 tours.\n[Vérifié] Vecteurs officiels Botan tiger.vec 2/2 (Tiger(20,3)).',
      'Die auf 160 Bit gekürzte Version von Tiger (erste 20 Bytes), 3 Runden.\n[Verifiziert] Offizielle Botan-Vektoren tiger.vec 2/2 (Tiger(20,3)).',
      '160-битная усечённая версия Tiger (первые 20 байт), 3 раунда.\n[Проверено] Официальные векторы Botan tiger.vec 2/2 (Tiger(20,3)).'],

    'tiger128': ['Tiger 的 128 位截断版本（取前 16 字节），3 轮。\n【验证】Botan tiger.vec 官方向量 2/2（Tiger(16,3)）。',
      'Tiger 的 128 位元截斷版本（取前 16 位元組），3 輪。\n【驗證】Botan tiger.vec 官方向量 2/2（Tiger(16,3)）。',
      'The 128-bit truncated version of Tiger (first 16 bytes), 3 rounds.\n[Verified] Botan tiger.vec official vectors 2/2 (Tiger(16,3)).',
      'Tiger の 128 ビット切り詰め版（先頭 16 バイト）、3 ラウンド。\n【検証】Botan tiger.vec 官方向量 2/2（Tiger(16,3)）。',
      'Tiger의 128비트 단축 버전(앞 16바이트), 3라운드.\n【검증】Botan tiger.vec 공식 벡터 2/2(Tiger(16,3)).',
      'Version tronquée de Tiger à 128 bits (16 premiers octets), 3 tours.\n[Vérifié] Vecteurs officiels Botan tiger.vec 2/2 (Tiger(16,3)).',
      'Die auf 128 Bit gekürzte Version von Tiger (erste 16 Bytes), 3 Runden.\n[Verifiziert] Offizielle Botan-Vektoren tiger.vec 2/2 (Tiger(16,3)).',
      '128-битная усечённая версия Tiger (первые 16 байт), 3 раунда.\n[Проверено] Официальные векторы Botan tiger.vec 2/2 (Tiger(16,3)).'],

    'parallel-md5-sha1': ['MD5 与 SHA-1 并行计算（SHA-1 取自本文件内置实现，已通过标准自检）。输出 = 两个哈希结果直接拼接（不是分块交错）。仅用于兼容需要该组合格式的系统，安全性不超过其中较强的那个哈希。',
      'MD5 與 SHA-1 平行計算（SHA-1 取自本檔案內建實作，已通過標準自檢）。輸出 = 兩個雜湊結果直接串接（不是分塊交錯）。僅用於相容需要該組合格式的系統，安全性不超過其中較強的那個雜湊。',
      'MD5 and SHA-1 computed in parallel (SHA-1 comes from the built-in implementation in this file and passes its standard self-test). Output = the two digests concatenated directly (not interleaved by block). Provided only for compatibility with systems requiring this combined format; security is no better than the stronger of the two hashes.',
      'MD5 と SHA-1 を並列計算（SHA-1 は本ファイル内蔵の実装で、標準自己テストに合格済み）。出力 = 二つのハッシュ結果を直接連結（ブロック単位の交互ではありません）。この組み合わせ形式を必要とするシステムとの互換用のみ。安全性は二つのうち強い方を超えません。',
      'MD5와 SHA-1 병렬 계산(SHA-1은 이 파일 내장 구현 사용, 표준 자체 검사 통과). 출력 = 두 해시 결과를 직접 연결(블록 인터리브 아님). 이 조합 형식이 필요한 시스템과의 호환용. 보안성은 둘 중 강한 쪽을 넘지 않습니다.',
      'MD5 et SHA-1 calculés en parallèle (SHA-1 provient de l’implémentation intégrée à ce fichier et passe son autotest standard). Sortie = les deux condensés concaténés directement (non entrelacés par bloc). Fourni uniquement pour la compatibilité avec les systèmes exigeant ce format combiné ; la sécurité ne dépasse pas celle du plus fort des deux hachages.',
      'MD5 und SHA-1 parallel berechnet (SHA-1 stammt aus der eingebauten Implementierung dieser Datei und besteht den Standard-Selbsttest). Ausgabe = die beiden Digests direkt aneinandergehängt (nicht blockweise verschachtelt). Nur für die Kompatibilität mit Systemen, die dieses kombinierte Format benötigen; die Sicherheit ist nicht besser als die des stärkeren der beiden Hashes.',
      'MD5 и SHA-1 вычисляются параллельно (SHA-1 берётся из встроенной реализации в этом файле и проходит стандартный самотест). Вывод = два дайджеста, просто склеенные (не чередующиеся по блокам). Предназначено только для совместимости с системами, требующими такого комбинированного формата; безопасность не превышает более сильный из двух хешей.'],

    'parallel-sha256-512': ['SHA-256 与 SHA-512 并行计算，输出 96 字节。输出 = 两个哈希结果直接拼接（不是分块交错）。仅用于兼容需要该组合格式的系统，安全性不超过其中较强的那个哈希。',
      'SHA-256 與 SHA-512 平行計算，輸出 96 位元組。輸出 = 兩個雜湊結果直接串接（不是分塊交錯）。僅用於相容需要該組合格式的系統，安全性不超過其中較強的那個雜湊。',
      'SHA-256 and SHA-512 computed in parallel, 96-byte output. Output = the two digests concatenated directly (not interleaved by block). Provided only for compatibility with systems requiring this combined format; security is no better than the stronger of the two hashes.',
      'SHA-256 と SHA-512 を並列計算し、96 バイトを出力。出力 = 二つのハッシュ結果を直接連結（ブロック単位の交互ではありません）。この組み合わせ形式を必要とするシステムとの互換用のみ。安全性は二つのうち強い方を超えません。',
      'SHA-256과 SHA-512 병렬 계산, 96바이트 출력. 출력 = 두 해시 결과를 직접 연결(블록 인터리브 아님). 이 조합 형식이 필요한 시스템과의 호환용. 보안성은 둘 중 강한 쪽을 넘지 않습니다.',
      'SHA-256 et SHA-512 calculés en parallèle, sortie de 96 octets. Sortie = les deux condensés concaténés directement (non entrelacés par bloc). Fourni uniquement pour la compatibilité avec les systèmes exigeant ce format combiné ; la sécurité ne dépasse pas celle du plus fort des deux hachages.',
      'SHA-256 und SHA-512 parallel berechnet, 96 Byte Ausgabe. Ausgabe = die beiden Digests direkt aneinandergehängt (nicht blockweise verschachtelt). Nur für die Kompatibilität mit Systemen, die dieses kombinierte Format benötigen; die Sicherheit ist nicht besser als die des stärkeren der beiden Hashes.',
      'SHA-256 и SHA-512 вычисляются параллельно, вывод 96 байт. Вывод = два дайджеста, просто склеенные (не чередующиеся по блокам). Предназначено только для совместимости с системами, требующими такого комбинированного формата; безопасность не превышает более сильный из двух хешей.']
  };

  var I18N = window.I18N || (window.I18N = {});
  var TABLES = I18N.__ALGO_TABLES || (I18N.__ALGO_TABLES = []);
  TABLES.push(INFO);
  I18N.__ALGO_INFO_HASH = INFO;
})();

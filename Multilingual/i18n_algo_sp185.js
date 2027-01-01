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

/* i18n_algo_sp185.js —— b202 六个 SP800-185 / SipHash-128 条目的八语译文
 * zh-CN 由运行时 ALGOS[i].info 机械导出，不手抄。
 * 用 push 注册。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';
  var INFO = {
    "siphash128-24": [
      "SipHash 的 128 位输出变体（c=2, d=4），官方 veorq/SipHash siphash.c outlen=16 分支。密钥 16 字节，输出 16 字节。与已上线的 SipHash-2-4（64 位）不互通。它不是加密哈希，不能替代 SHA-256。",
      "SipHash-128-2-4（128 位 PRF）（SipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16.）。本實作為官方原始碼轉譯，並以獨立編譯的裁判逐位元組驗證。",
      "SipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16.",
      "SipHash-128-2-4（128 位 PRF） はSipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16.。独立にコンパイルした参照実装とバイト単位で照合済み。",
      "SipHash-128-2-4（128 位 PRF）: SipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다.",
      "SipHash-128-2-4（128 位 PRF） : SipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16. Vérifié octet par octet contre une implémentation de référence compilée indépendamment.",
      "SipHash-128-2-4（128 位 PRF）: SipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft.",
      "SipHash-128-2-4（128 位 PRF）: SipHash-128-2-4, a keyed PRF with 128-bit output. Verified byte for byte against the official veorq/SipHash C implementation compiled with outlen=16. Проверено побайтно против независимо скомпилированной эталонной реализации."
    ],
    "siphash128-48": [
      "SipHash 的 128 位输出变体（c=4, d=8），与 SipHash-128-2-4 同为 16 字节输出但轮数不同、结果不同。参照 veorq/SipHash 官方实现以 -DcROUNDS=4 -DdROUNDS=8 编译产出的 64 组 KAT。",
      "SipHash-128-4-8（128 位 PRF）（SipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation.）。本實作為官方原始碼轉譯，並以獨立編譯的裁判逐位元組驗證。",
      "SipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation.",
      "SipHash-128-4-8（128 位 PRF） はSipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation.。独立にコンパイルした参照実装とバイト単位で照合済み。",
      "SipHash-128-4-8（128 位 PRF）: SipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다.",
      "SipHash-128-4-8（128 位 PRF） : SipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation. Vérifié octet par octet contre une implémentation de référence compilée indépendamment.",
      "SipHash-128-4-8（128 位 PRF）: SipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft.",
      "SipHash-128-4-8（128 位 PRF）: SipHash-128-4-8, a keyed PRF with 128-bit output and 4/8 rounds. Verified byte for byte against the official veorq/SipHash C implementation. Проверено побайтно против независимо скомпилированной эталонной реализации."
    ],
    "tuplehash128": [
      "NIST SP 800-185 元组哈希，各元素按长度前缀编码后一起哈希，天然抗「拼接歧义」。输入栏用竖线 | 分隔多个元素（如 aa|bb|cc），密钥栏填定制串 S，参数栏填输出字节数。裁判为 XKCP 官方 SP800-185.c 编译产出的 54 组 KAT。",
      "TupleHash128（SP 800-185）（NIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation.）。本實作為官方原始碼轉譯，並以獨立編譯的裁判逐位元組驗證。",
      "NIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation.",
      "TupleHash128（SP 800-185） はNIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation.。独立にコンパイルした参照実装とバイト単位で照合済み。",
      "TupleHash128（SP 800-185）: NIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다.",
      "TupleHash128（SP 800-185） : NIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation. Vérifié octet par octet contre une implémentation de référence compilée indépendamment.",
      "TupleHash128（SP 800-185）: NIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft.",
      "TupleHash128（SP 800-185）: NIST SP 800-185 TupleHash128. Tuple elements are length-prefixed before hashing, preventing concatenation ambiguity. Verified against 54 KAT cases from the XKCP reference implementation. Проверено побайтно против независимо скомпилированной эталонной реализации."
    ],
    "tuplehash256": [
      "TupleHash 的 256 位安全版本（cSHAKE256 内核，默认输出 64 字节）。输入栏用 | 分隔元素，密钥栏填定制串 S。与 TupleHash128 结果不互通。",
      "TupleHash256（SP 800-185）（NIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation.）。本實作為官方原始碼轉譯，並以獨立編譯的裁判逐位元組驗證。",
      "NIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation.",
      "TupleHash256（SP 800-185） はNIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation.。独立にコンパイルした参照実装とバイト単位で照合済み。",
      "TupleHash256（SP 800-185）: NIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다.",
      "TupleHash256（SP 800-185） : NIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. Vérifié octet par octet contre une implémentation de référence compilée indépendamment.",
      "TupleHash256（SP 800-185）: NIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft.",
      "TupleHash256（SP 800-185）: NIST SP 800-185 TupleHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. Проверено побайтно против независимо скомпилированной эталонной реализации."
    ],
    "parallelhash128": [
      "NIST SP 800-185 可并行哈希：消息按 B 字节分块，各块独立 SHAKE128 取 32 字节摘要，再串接做 cSHAKE128。输入栏填消息，密钥栏填定制串 S，参数栏可写「32,128」指定输出长度与块大小。B 必须是 2 的幂（XKCP 官方实现约束）。裁判为 XKCP 官方实现编译产出的 72 组 KAT。",
      "ParallelHash128（SP 800-185）（NIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP.）。本實作為官方原始碼轉譯，並以獨立編譯的裁判逐位元組驗證。",
      "NIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP.",
      "ParallelHash128（SP 800-185） はNIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP.。独立にコンパイルした参照実装とバイト単位で照合済み。",
      "ParallelHash128（SP 800-185）: NIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다.",
      "ParallelHash128（SP 800-185） : NIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP. Vérifié octet par octet contre une implémentation de référence compilée indépendamment.",
      "ParallelHash128（SP 800-185）: NIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft.",
      "ParallelHash128（SP 800-185）: NIST SP 800-185 ParallelHash128: the message is split into blocks, each hashed with SHAKE128, then combined with cSHAKE128. Verified against 72 KAT cases from XKCP. Проверено побайтно против независимо скомпилированной эталонной реализации."
    ],
    "parallelhash256": [
      "ParallelHash 的 256 位安全版本（各块 SHAKE256 取 64 字节摘要，外层 cSHAKE256，默认输出 64 字节）。与 ParallelHash128 结果不互通。",
      "ParallelHash256（SP 800-185）（NIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation.）。本實作為官方原始碼轉譯，並以獨立編譯的裁判逐位元組驗證。",
      "NIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation.",
      "ParallelHash256（SP 800-185） はNIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation.。独立にコンパイルした参照実装とバイト単位で照合済み。",
      "ParallelHash256（SP 800-185）: NIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다.",
      "ParallelHash256（SP 800-185） : NIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. Vérifié octet par octet contre une implémentation de référence compilée indépendamment.",
      "ParallelHash256（SP 800-185）: NIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft.",
      "ParallelHash256（SP 800-185）: NIST SP 800-185 ParallelHash256, the 256-bit-security variant. Verified against the XKCP reference implementation. Проверено побайтно против независимо скомпилированной эталонной реализации."
    ]
  };
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();

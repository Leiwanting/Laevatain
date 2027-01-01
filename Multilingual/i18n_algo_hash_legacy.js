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

/* i18n_algo_hash_legacy.js —— b191 五个哈希条目的八语译文
 * zh-CN 取自运行时 ALGOS[i].info（由 _b191_genjs.py 同串生成，不手抄）。
 * 用 push 注册：挂属性会让译文片不被加载而测试仍绿（b187 栽过）。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';
  var INFO = {
    "md2": [
      "MD2（RFC 1319，1992）：128 位哈希，16 字节块、带校验和字节、18 轮 S 盒混淆。早已被彻底攻破，RFC 6149 将其列为 Historic，仅用于历史教学与旧数据兼容，禁止用于生产。向量取自 RFC 1319 官方七组，并由 pycryptodome 独立实现交叉验证；S 盒从 pycryptodome 官方源码提取而非手抄。",
      "MD2（broken and historic, for study and legacy compatibility only, never for production）。本實作為官方原始碼轉譯，並以獨立編譯的參照實作逐位元組驗證；僅供學習與舊資料相容。",
      "MD2 is broken and historic, for study and legacy compatibility only, never for production. Verified byte for byte against an independently compiled reference implementation; for study and legacy compatibility only.",
      "MD2 はbroken and historic, for study and legacy compatibility only, never for production。独立にコンパイルした参照実装とバイト単位で照合済み。学習・旧データ互換用であり、本番利用は不可。",
      "MD2: broken and historic, for study and legacy compatibility only, never for production. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다. 학습 및 레거시 호환용이며 프로덕션 사용 금지.",
      "MD2 : broken and historic, for study and legacy compatibility only, never for production. Vérifié octet par octet contre une implémentation de référence compilée indépendamment ; pour l'étude et la compatibilité legacy uniquement.",
      "MD2: broken and historic, for study and legacy compatibility only, never for production. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft; nur für Studium und Legacy-Kompatibilität.",
      "MD2: broken and historic, for study and legacy compatibility only, never for production. Проверено побайтно против независимо скомпилированной эталонной реализации; только для обучения и совместимости, не для продакшена."
    ],
    "ripemd128": [
      "RIPEMD-128：RIPEMD 家族的 128 位输出变体，双线各 4 轮共 64 步，结构与 RIPEMD-160 同族但链长更短。安全性已不推荐用于新系统，供兼容旧协议与教学使用。参照物为 Crypto++ 官方 ripemd.cpp 编译出的独立 C 裁判，该裁判的 RIPEMD-160 已与 pycryptodome 逐组交叉验证。",
      "RIPEMD-128（a 128-bit legacy digest, no longer recommended for new systems）。本實作為官方原始碼轉譯，並以獨立編譯的參照實作逐位元組驗證；僅供學習與舊資料相容。",
      "RIPEMD-128 is a 128-bit legacy digest, no longer recommended for new systems. Verified byte for byte against an independently compiled reference implementation; for study and legacy compatibility only.",
      "RIPEMD-128 はa 128-bit legacy digest, no longer recommended for new systems。独立にコンパイルした参照実装とバイト単位で照合済み。学習・旧データ互換用であり、本番利用は不可。",
      "RIPEMD-128: a 128-bit legacy digest, no longer recommended for new systems. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다. 학습 및 레거시 호환용이며 프로덕션 사용 금지.",
      "RIPEMD-128 : a 128-bit legacy digest, no longer recommended for new systems. Vérifié octet par octet contre une implémentation de référence compilée indépendamment ; pour l'étude et la compatibilité legacy uniquement.",
      "RIPEMD-128: a 128-bit legacy digest, no longer recommended for new systems. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft; nur für Studium und Legacy-Kompatibilität.",
      "RIPEMD-128: a 128-bit legacy digest, no longer recommended for new systems. Проверено побайтно против независимо скомпилированной эталонной реализации; только для обучения и совместимости, не для продакшена."
    ],
    "ripemd256": [
      "RIPEMD-256：RIPEMD 家族 256 位输出变体，双线各 4 轮，初始状态与 128 位版不同、不做交叉链互换。输出长度与 SHA-256 相同但结构无关，安全性同样不推荐用于新系统。参照物为 Crypto++ 官方 ripemd.cpp 编译出的独立 C 裁判，经 RIPEMD-160 与 pycryptodome 交叉验证。",
      "RIPEMD-256（a 256-bit legacy digest, no longer recommended for new systems）。本實作為官方原始碼轉譯，並以獨立編譯的參照實作逐位元組驗證；僅供學習與舊資料相容。",
      "RIPEMD-256 is a 256-bit legacy digest, no longer recommended for new systems. Verified byte for byte against an independently compiled reference implementation; for study and legacy compatibility only.",
      "RIPEMD-256 はa 256-bit legacy digest, no longer recommended for new systems。独立にコンパイルした参照実装とバイト単位で照合済み。学習・旧データ互換用であり、本番利用は不可。",
      "RIPEMD-256: a 256-bit legacy digest, no longer recommended for new systems. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다. 학습 및 레거시 호환용이며 프로덕션 사용 금지.",
      "RIPEMD-256 : a 256-bit legacy digest, no longer recommended for new systems. Vérifié octet par octet contre une implémentation de référence compilée indépendamment ; pour l'étude et la compatibilité legacy uniquement.",
      "RIPEMD-256: a 256-bit legacy digest, no longer recommended for new systems. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft; nur für Studium und Legacy-Kompatibilität.",
      "RIPEMD-256: a 256-bit legacy digest, no longer recommended for new systems. Проверено побайтно против независимо скомпилированной эталонной реализации; только для обучения и совместимости, не для продакшена."
    ],
    "ripemd320": [
      "RIPEMD-320：RIPEMD 家族 320 位输出变体，是 RIPEMD-160 的双线并联加长版，每轮交换两条线的 e 寄存器。安全余量高于 128/256 位变体，但同样不属于现行推荐算法。参照物为 Crypto++ 官方 ripemd.cpp 编译出的独立 C 裁判，经 RIPEMD-160 与 pycryptodome 交叉验证。",
      "RIPEMD-320（a 320-bit legacy digest from the RIPEMD-160 family）。本實作為官方原始碼轉譯，並以獨立編譯的參照實作逐位元組驗證；僅供學習與舊資料相容。",
      "RIPEMD-320 is a 320-bit legacy digest from the RIPEMD-160 family. Verified byte for byte against an independently compiled reference implementation; for study and legacy compatibility only.",
      "RIPEMD-320 はa 320-bit legacy digest from the RIPEMD-160 family。独立にコンパイルした参照実装とバイト単位で照合済み。学習・旧データ互換用であり、本番利用は不可。",
      "RIPEMD-320: a 320-bit legacy digest from the RIPEMD-160 family. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다. 학습 및 레거시 호환용이며 프로덕션 사용 금지.",
      "RIPEMD-320 : a 320-bit legacy digest from the RIPEMD-160 family. Vérifié octet par octet contre une implémentation de référence compilée indépendamment ; pour l'étude et la compatibilité legacy uniquement.",
      "RIPEMD-320: a 320-bit legacy digest from the RIPEMD-160 family. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft; nur für Studium und Legacy-Kompatibilität.",
      "RIPEMD-320: a 320-bit legacy digest from the RIPEMD-160 family. Проверено побайтно против независимо скомпилированной эталонной реализации; только для обучения и совместимости, не для продакшена."
    ],
    "siphash-48": [
      "SipHash-4-8：压缩 4 轮、终结 8 轮的保守参数，比 2-4 慢但安全余量更大。16 字节密钥加消息输出 64 位标签，用于哈希表防碰撞，不是加密哈希、不能替代 SHA-256。向量由 veorq/SipHash 官方 siphash.c 以 cROUNDS=4、dROUNDS=8 编译产出；同一份源码按默认 2-4 编译时先与官方 64 组 vectors.h 自校 64/64。",
      "SipHash-4-8（a keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash）。本實作為官方原始碼轉譯，並以獨立編譯的參照實作逐位元組驗證；僅供學習與舊資料相容。",
      "SipHash-4-8 is a keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash. Verified byte for byte against an independently compiled reference implementation; for study and legacy compatibility only.",
      "SipHash-4-8 はa keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash。独立にコンパイルした参照実装とバイト単位で照合済み。学習・旧データ互換用であり、本番利用は不可。",
      "SipHash-4-8: a keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash. 독립적으로 컴파일한 참조 구현과 바이트 단위로 검증했습니다. 학습 및 레거시 호환용이며 프로덕션 사용 금지.",
      "SipHash-4-8 : a keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash. Vérifié octet par octet contre une implémentation de référence compilée indépendamment ; pour l'étude et la compatibilité legacy uniquement.",
      "SipHash-4-8: a keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash. Byteweise gegen eine unabhängig kompilierte Referenzimplementierung geprüft; nur für Studium und Legacy-Kompatibilität.",
      "SipHash-4-8: a keyed PRF with 4 compression and 8 finalization rounds, not an encryption hash. Проверено побайтно против независимо скомпилированной эталонной реализации; только для обучения и совместимости, не для продакшена."
    ]
  };
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();

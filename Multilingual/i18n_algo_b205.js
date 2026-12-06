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
/* i18n_algo_b205.js —— b205 两条降轮 ChaCha 的说明（8 列增量表）
 * 顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru；
 * 后加语言越界时由 I18N.algoInfo 回退英文，不机翻。 */
(function () {
  'use strict';
  var INFO = {
    'chacha20-8': ['ChaCha8（djb 2008 布局的降轮变体）：64 位 counter + 64 位 nonce，双轮次数由 10 降为 4。与 RFC 7539 的 chacha20 不兼容，与已上线的 chacha20-djb 同布局。官方向量：google/adiantum 官方 test_vectors 的 other.json（8 轮 16 组 32 条）逐字节对拍通过。⚠ 降轮版安全性低于 20 轮，仅供互通与教学，不用于新系统。',
      'ChaCha8（djb 2008 降輪配置）：64 位計數器 + 64 位 nonce，雙輪次數由 10 降為 4。與 RFC 7539 的 chacha20 不相容。官方向量：google/adiantum other.json（8 輪 16 組 32 條）逐位元組對拍通過。⚠ 僅供互通與教學。',
      'ChaCha8 (reduced-round variant of the djb 2008 layout): 64-bit counter + 64-bit nonce, 4 double-rounds instead of 10. Incompatible with RFC 7539 chacha20; same layout as the shipped chacha20-djb entry. Official vectors: google/adiantum test_vectors other.json (16 sets / 32 vectors, 8 rounds), verified byte-for-byte. Reduced-round security is lower than 20 rounds; interoperability and teaching only.',
      'ChaCha8（djb 2008 配置の減ラウンド版）：64 ビットカウンタ + 64 ビット nonce、双ラウンド 10→4。RFC 7539 の chacha20 とは非互換。公式ベクトル：google/adiantum other.json（8 ラウンド 16 組 32 件）を逐バイト照合。⚠ 相互運用・教育用。',
      'ChaCha8 (djb 2008 레이아웃의 축소 라운드 변형): 64비트 카운터 + 64비트 nonce, 이중 라운드 10→4. RFC 7539 chacha20과 비호환. 공식 벡터: google/adiantum other.json(8라운드 16세트 32건) 바이트 단위 대조. ⚠ 상호운용·교육용.',
      'ChaCha8 (variante à tours réduits du layout djb 2008) : compteur 64 bits + nonce 64 bits, 4 doubles-tours au lieu de 10. Incompatible avec chacha20 RFC 7539. Vecteurs officiels : google/adiantum test_vectors other.json (16 jeux / 32 vecteurs, 8 tours), vérifiés octet par octet. ⚠ Interopérabilité et pédagogie uniquement.',
      'ChaCha8 (reducierte Rundenvariante des djb-2008-Layouts): 64-Bit-Zähler + 64-Bit-Nonce, 4 Doppelrunden statt 10. Nicht kompatibel mit RFC-7539-chacha20. Offizielle Vektoren: google/adiantum test_vectors other.json (16 Sätze / 32 Vektoren, 8 Runden), bytegleich geprüft. ⚠ Nur Interoperabilität und Lehre.',
      'ChaCha8 (вариант djb 2008 с уменьшенным числом раундов): 64-битный счётчик + 64-битный nonce, 4 двойных раунда вместо 10. Несовместим с chacha20 RFC 7539. Официальные векторы: google/adiantum test_vectors other.json (16 наборов / 32 вектора, 8 раундов), побайтово сверены. ⚠ Только для совместимости и обучения.'],
    'chacha20-12': ['ChaCha12（djb 2008 布局的降轮变体）：64 位 counter + 64 位 nonce，双轮次数由 10 降为 6。与 RFC 7539 的 chacha20 不兼容，与已上线的 chacha20-djb 同布局。官方向量：google/adiantum 官方 test_vectors 的 other.json（12 轮 16 组 32 条）逐字节对拍通过。⚠ 降轮版安全性低于 20 轮，仅供互通与教学，不用于新系统。',
      'ChaCha12（djb 2008 降輪配置）：64 位計數器 + 64 位 nonce，雙輪次數由 10 降為 6。與 RFC 7539 的 chacha20 不相容。官方向量：google/adiantum other.json（12 輪 16 組 32 條）逐位元組對拍通過。⚠ 僅供互通與教學。',
      'ChaCha12 (reduced-round variant of the djb 2008 layout): 64-bit counter + 64-bit nonce, 6 double-rounds instead of 10. Incompatible with RFC 7539 chacha20; same layout as the shipped chacha20-djb entry. Official vectors: google/adiantum test_vectors other.json (16 sets / 32 vectors, 12 rounds), verified byte-for-byte. Reduced-round security is lower than 20 rounds; interoperability and teaching only.',
      'ChaCha12（djb 2008 配置の減ラウンド版）：64 ビットカウンタ + 64 ビット nonce、双ラウンド 10→6。RFC 7539 の chacha20 とは非互換。公式ベクトル：google/adiantum other.json（12 ラウンド 16 組 32 件）を逐バイト照合。⚠ 相互運用・教育用。',
      'ChaCha12 (djb 2008 레이아웃의 축소 라운드 변형): 64비트 카운터 + 64비트 nonce, 이중 라운드 10→6. RFC 7539 chacha20과 비호환. 공식 벡터: google/adiantum other.json(12라운드 16세트 32건) 바이트 단위 대조. ⚠ 상호운용·교육용.',
      'ChaCha12 (variante à tours réduits du layout djb 2008) : compteur 64 bits + nonce 64 bits, 6 doubles-tours au lieu de 10. Incompatible avec chacha20 RFC 7539. Vecteurs officiels : google/adiantum test_vectors other.json (16 jeux / 32 vecteurs, 12 tours), vérifiés octet par octet. ⚠ Interopérabilité et pédagogie uniquement.',
      'ChaCha12 (reducierte Rundenvariante des djb-2008-Layouts): 64-Bit-Zähler + 64-Bit-Nonce, 6 Doppelrunden statt 10. Nicht kompatibel mit RFC-7539-chacha20. Offizielle Vektoren: google/adiantum test_vectors other.json (16 Sätze / 32 Vektoren, 12 Runden), bytegleich geprüft. ⚠ Nur Interoperabilität und Lehre.',
      'ChaCha12 (вариант djb 2008 с уменьшенным числом раундов): 64-битный счётчик + 64-битный nonce, 6 двойных раундов вместо 10. Несовместим с chacha20 RFC 7539. Официальные векторы: google/adiantum test_vectors other.json (16 наборов / 32 вектора, 12 раундов), побайтово сверены. ⚠ Только для совместимости и обучения.']
  };
  if (typeof window !== 'undefined' && window.I18N && window.I18N.merge) window.I18N.merge(INFO);
  else if (typeof globalThis !== 'undefined') { globalThis.__I18N_B205 = INFO; }
})();

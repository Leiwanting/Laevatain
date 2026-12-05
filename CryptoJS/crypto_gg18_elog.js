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
/* ============================================================
 * GG18 / CGGMP21 零知识证明套件（九）：Π^elog
 *   —— 「ElGamal 密文的明文 == 另一个基点下的承诺值」证明
 * ------------------------------------------------------------
 * 证明目标：给定一条 ElGamal 密文 E = (L, M) = (λ·G, y·G + λ·X)
 *   （X 为接收方公钥）、一个独立基点 H、以及一个点 Y = y·H，
 *   证明【密文里加密的 y】与【Y 中使用的 y】是同一个值，且不泄露 y 与 λ。
 *   用途：门限 ECDSA 里 MtA 之后各方拿到的是「加了密的份额」，
 *   需要用这条证明把「密文里的值」和「对外承诺的点」绑死 ——
 *   否则参与方可以对同一个密文声称两个不同的 y。
 *
 * 结构（标准三步 Chaum–Pedersen 变体，三条等式共用一个挑战 e）：
 *   承诺：α, m ←$ Z_q
 *         A  = α·G
 *         Nc = m·G + α·X
 *         B  = m·H
 *   挑战：e = H(E, X, Y, H, A, Nc, B) ∈ [0, q)
 *   响应：Z = α + e·λ   (mod q)
 *         U = m + e·y   (mod q)
 *   验证：① Z·G          == A + e·L
 *         ② U·G + Z·X    == Nc + e·M
 *         ③ U·H          == B + e·Y
 *
 * ⚠ 关键坑一：Z、U 都是【纯标量 mod q】（这与 Π^dec / Π^log 完全不同！）。
 *   那两个的 z1 是完整整数、不取模，因为它们同时落在 Paillier 明文位
 *   （周期 N）和标量位（周期 q）上；本证明只在曲线上验证，没有 Paillier
 *   分量，所以按标准 Schnorr 取 mod q 即可。反过来，本证明若照抄
 *   Π^dec 的「不取模」写法，①② 会一起崩且报错毫无指向性。
 *
 * ⚠ 关键坑二：基点 H 必须【相对 G 的离散对数未知】。若图省事写成
 *   H = 2·G，则 Y = y·H = (2y)·G，任何人都能从 Y 反解出 2y 进而得到 y ——
 *   证明本身没坏，但被证明的秘密直接泄露了。本实现用 try-and-increment
 *   从固定串派生 H（nothing-up-my-sleeve），并把坐标写进输出供核对。
 *
 * ⚠ 关键坑三：三条等式各【只】覆盖一个公开分量，互不冗余：
 *     ① 只覆盖 L（λ 侧）      —— 篡改 L 只有 ① 拒绝
 *     ② 只覆盖 M（密文明文侧） —— 篡改 M 只有 ② 拒绝
 *     ③ 只覆盖 Y（承诺侧）     —— 篡改 Y 只有 ③ 拒绝
 *   测试里这三种篡改各构造一份，并断言【另外两条仍为 true】——
 *   否则「等式写成恒真」会被别的等式掩盖（本项目栽过多次的盲区）。
 *
 * 规格来源：taurushq-io/multi-party-sig（Go）pkg/zk/elog/elog.go ——
 *    Public/Private/Commitment/Proof 结构体字段注释、
 *    NewProof（69–86 行）、Verify（88–123 行）、challenge（125–130 行）；
 *    对应 CGGMP21 附录 A.1 的 Π^elog。
 *   ⚠ 挑战 e 的字节派生格式属【实现选择】（Go 走 sample.Scalar(hash.Digest())，
 *     论文未规定具体格式），已在条目说明中注明。
 * ============================================================ */
(function () {
  var G0 = (typeof globalThis !== 'undefined') ? globalThis : this;

  var ELG2_CURVE = 'k1';

  function curveOf(name) {
    var C = G0.CURVES;
    if (!C || !C[name]) throw new Error('缺少曲线 ' + name);
    return C[name];
  }
  function elg2Sha512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现');
  }
  function digestToBig(d) {
    var v = 0n;
    for (var i = 0; i < d.length; i++) v = (v << 8n) | BigInt(d[i]);
    return v;
  }
  function hx(v) { return v.toString(16); }
  function phex(P) { return hx(P.x) + ',' + hx(P.y); }
  function sc(v, q) { var r = v % q; return r < 0n ? r + q : r; }
  function ptEq(P, Q) { return !!P && !!Q && P.x === Q.x && P.y === Q.y; }

  /* ---- 独立基点 H：try-and-increment（离散对数对 G 未知）---- */
  function deriveH(cv) {
    for (var i = 0; i < 512; i++) {
      var x = digestToBig(elg2Sha512(new TextEncoder().encode('gg18-pi-elog-H|' + cv.name + '|' + i))) % cv.p;
      var alpha = ((x * x % cv.p * x) % cv.p + (cv.a * x) % cv.p + cv.b) % cv.p;
      var y = cv.sqrtModP(alpha);
      if (y !== null && y !== undefined) return { x: x, y: y };
    }
    throw new Error('第二基点 H 派生失败');
  }

  /* ---- Fiat–Shamir 挑战：e ∈ [0, q) ---- */
  function elg2Challenge(cv, E, X, Y, H, A, Nc, B) {
    var h = 'gg18-pi-elog|' + phex(E.L) + '|' + phex(E.M) + '|' + phex(X) + '|' +
      phex(Y) + '|' + phex(H) + '|' + phex(A) + '|' + phex(Nc) + '|' + phex(B);
    return digestToBig(elg2Sha512(new TextEncoder().encode(h))) % cv.n;
  }

  /* ---- 证明（原始版，允许测试注入 α、m 与【声称的】公共输入）----
     ⚠ claim 参数只给测试用：模拟【恶意 prover】——他先挑好承诺，
       再用一份被篡改过的公共输入（L' / M' / Y'）去算挑战，然后照常
       用自己知道的 (y, λ) 生成 Z、U 并提交。
       这是真实攻击者的行为：他不会傻到提交一个和自己响应不匹配的挑战。
       若只是"生成完再改 L"，挑战会被重算、三条等式一起崩 ——
       那样根本测不出"哪一条等式在起作用"（本批首版就踩了这个）。 */
  function elg2ProveRaw(cv, y, lam, X, H, alpha, m, claim) {
    var q = cv.n, Gp = { x: cv.gx, y: cv.gy };
    var L = cv.mul(sc(lam, q), Gp);
    var M = cv.add(cv.mul(sc(y, q), Gp), cv.mul(sc(lam, q), X));
    var Y = cv.mul(sc(y, q), H);
    var cL = (claim && claim.L) ? claim.L : L;
    var cM = (claim && claim.M) ? claim.M : M;
    var cY = (claim && claim.Y) ? claim.Y : Y;
    var A = cv.mul(sc(alpha, q), Gp);
    var Nc = cv.add(cv.mul(sc(m, q), Gp), cv.mul(sc(alpha, q), X));
    var B = cv.mul(sc(m, q), H);
    if (!L || !M || !Y || !A || !Nc || !B) throw new Error('EC 点运算失败（承诺）');
    var E = { L: cL, M: cM };
    var e = elg2Challenge(cv, E, X, cY, H, A, Nc, B);
    var Z = sc(sc(alpha, q) + sc(e, q) * sc(lam, q), q);
    var U = sc(sc(m, q) + sc(e, q) * sc(y, q), q);
    return {
      E: E, X: X, Y: cY, H: H,
      A: A, Nc: Nc, B: B,
      e: e, Z: Z, U: U,
      pub: { X: X, Y: cY, H: H, E: E },
      priv: { y: sc(y, q), lam: sc(lam, q), alpha: sc(alpha, q), m: sc(m, q) }
    };
  }
  function elg2Prove(cv, y, lam, X, H) {
    var q = cv.n;
    return elg2ProveRaw(cv, y, lam, X, H, randScalar(cv), randScalar(cv));
  }
  function randScalar(cv) {
    var nb = (cv.n.toString(2).length >> 3) + 8;
    var b = new Uint8Array(nb);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (var i = 0; i < nb; i++) b[i] = Math.floor(Math.random() * 256);
    var v = 0n;
    for (var j = 0; j < b.length; j++) v = (v << 8n) | BigInt(b[j]);
    return v % cv.n;
  }

  /* ---- 验证 ---- */
  function elg2Verify(cv, pf) {
    var q = cv.n, Gp = { x: cv.gx, y: cv.gy };
    var out = { ok: false, why: [], checks: {} };
    var A = pf.A, Nc = pf.Nc, B = pf.B, E = pf.E, X = pf.X, Y = pf.Y, H = pf.H;

    var fmtOk = !!(A && Nc && B && E && E.L && E.M && X && Y && H) &&
      !!pf.Z && !!pf.U;
    out.checks.format = fmtOk;
    if (!fmtOk) { out.why.push('证明分量缺失或为零'); return out; }

    var e = elg2Challenge(cv, E, X, Y, H, A, Nc, B);
    var chOk = (pf.e === e);
    out.checks.challenge = chOk;
    if (!chOk) out.why.push('挑战不自洽（e 与重算值不符）');

    /* ① Z·G == A + e·L */
    var lhs1 = cv.mul(sc(pf.Z, q), Gp);
    var rhs1 = cv.add(A, cv.mul(sc(e, q), E.L));
    var c1 = ptEq(lhs1, rhs1);
    out.checks.eqL = c1;
    if (!c1) out.why.push('① Z·G ≠ A + e·L（λ 侧不一致）');

    /* ② U·G + Z·X == Nc + e·M */
    var lhs2 = cv.add(cv.mul(sc(pf.U, q), Gp), cv.mul(sc(pf.Z, q), X));
    var rhs2 = cv.add(Nc, cv.mul(sc(e, q), E.M));
    var c2 = ptEq(lhs2, rhs2);
    out.checks.eqM = c2;
    if (!c2) out.why.push('② U·G + Z·X ≠ Nc + e·M（密文明文侧不一致）');

    /* ③ U·H == B + e·Y */
    var lhs3 = cv.mul(sc(pf.U, q), H);
    var rhs3 = cv.add(B, cv.mul(sc(e, q), Y));
    var c3 = ptEq(lhs3, rhs3);
    out.checks.eqY = c3;
    if (!c3) out.why.push('③ U·H ≠ B + e·Y（承诺侧 y 不一致）');

    out.ok = fmtOk && chOk && c1 && c2 && c3;
    return out;
  }

  /* ---- JSON 编解码 ---- */
  function ptObj(P) { return { x: P.x.toString(), y: P.y.toString() }; }
  function ptBig(o, name) {
    if (!o || o.x === undefined || o.y === undefined) throw new Error('缺少点 ' + name);
    return { x: BigInt(String(o.x)), y: BigInt(String(o.y)) };
  }
  function elg2ToObj(cv, pf) {
    return {
      scheme: 'GG18 Π^elog（ElGamal 密文明文 == 独立基点下的承诺值）',
      curve: cv.name,
      E: { L: ptObj(pf.E.L), M: ptObj(pf.E.M) },
      X: ptObj(pf.X), Y: ptObj(pf.Y), H: ptObj(pf.H),
      A: ptObj(pf.A), Nc: ptObj(pf.Nc), B: ptObj(pf.B),
      Z: pf.Z.toString(), U: pf.U.toString(), e: pf.e.toString()
    };
  }
  function elg2ParseObj(cv, o) {
    return {
      E: { L: ptBig(o.E && o.E.L, 'E.L'), M: ptBig(o.E && o.E.M, 'E.M') },
      X: ptBig(o.X, 'X'), Y: ptBig(o.Y, 'Y'), H: ptBig(o.H, 'H'),
      A: ptBig(o.A, 'A'), Nc: ptBig(o.Nc, 'Nc'), B: ptBig(o.B, 'B'),
      Z: BigInt(String(o.Z)), U: BigInt(String(o.U)),
      e: BigInt(String(o.e))
    };
  }

  G0.GG18_ELOG = {
    curve: ELG2_CURVE, deriveH: deriveH, challenge: elg2Challenge,
    prove: elg2Prove, proveRaw: elg2ProveRaw, verify: elg2Verify,
    toObj: elg2ToObj, parseObj: elg2ParseObj, randScalar: randScalar
  };

  /* ============================================================
   * 条目注册
   * ============================================================ */
  if (typeof reg === 'function') {
    reg({
      id: 'gg18-elogproof',
      name: 'GG18 Π^elog（ElGamal 明文与承诺值一致）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '明文 y,随机数 λ（十进制或 0x 十六进制，逗号分隔；留空随机生成）',
      param: true, paramOptional: true,
      paramLabel: '参数：曲线名   例：k1（默认，secp256k1）；可选 p256/p384/p521/sm2',
      info: 'GG18 / CGGMP21 附录 A.1 的 Π^elog：证明 ElGamal 密文 E=(L,M)=(λ·G, y·G+λ·X) 里加密的 y，与独立基点 H 下的承诺点 Y=y·H 使用的是同一个 y，且不泄露 y 与 λ。门限 ECDSA 的 MtA 之后各方持有的是「加了密的份额」，必须用这条证明把密文里的值与对外承诺的点绑死，否则参与方可对同一密文声称两个不同的 y。三条等式共用一个挑战：A=α·G、Nc=m·G+α·X、B=m·H，响应 Z=α+e·λ、U=m+e·y（均在 mod q 下）；验证 ① Z·G == A+e·L ② U·G+Z·X == Nc+e·M ③ U·H == B+e·Y。⚠ 三个易错点：Z、U 是纯标量 mod q（与 Π^dec / Π^log 的「不取模」写法相反）；基点 H 的离散对数对 G 必须未知（写成 H=2·G 会直接泄露 y，证明却照样通过）；三条等式各只覆盖一个公开分量、互不冗余。⚠ 挑战 e 的字节派生格式属实现选择。',
      enc: function (b, k, p, fmt) {
        var cid = ELG2_CURVE;
        if (p && String(p).trim()) cid = String(p).trim().toLowerCase();
        var cv = curveOf(cid);
        if (!cv) throw new Error('未知曲线：' + cid + '（可选 k1/p256/p384/p521/sm2）');

        var y, lam;
        if (k && String(k).trim()) {
          var parts = String(k).trim().split(',');
          if (parts.length !== 2) throw new Error('请输入两个标量，格式：y,λ（十进制或 0x 十六进制，逗号分隔）');
          y = parseScalar(parts[0].trim(), cv, 'y');
          lam = parseScalar(parts[1].trim(), cv, 'λ');
        } else {
          y = randScalar(cv);
          lam = randScalar(cv);
        }
        var X = cv.mul(randScalar(cv), { x: cv.gx, y: cv.gy });   /* 接收方公钥 */
        var H = deriveH(cv);
        var pf = elg2Prove(cv, y, lam, X, H);
        var o = elg2ToObj(cv, pf);
        o.pub = { X: ptObj(X), Y: ptObj(pf.Y), H: ptObj(H) };
        o.privDemo = { y: sc(y, cv.n).toString(), lam: sc(lam, cv.n).toString(), x: '' };
        o.note = '⚠ y、λ 仅用于【本机演示与复算】——真实协议中它们是证明方的私有输入，绝不能随证明发送。';
        return JSON.stringify(o, null, 2);
      },
      dec: function (b, k, p, fmt) {
        var s = typeof b === 'string' ? b : new TextDecoder().decode(b);
        var o;
        try { o = JSON.parse(s); } catch (e2) { throw new Error('证明不是合法 JSON：' + e2.message); }
        if (o.scheme && o.scheme.indexOf('Π^elog') < 0)
          throw new Error('这不是 Π^elog 证明（scheme=' + o.scheme + '）');
        var cv = curveOf(ELG2_CURVE);
        if (o.curve) {
          var want = String(o.curve);
          var CC = G0.CURVES || {};
          for (var k in CC) {
            if (!Object.prototype.hasOwnProperty.call(CC, k)) continue;
            if (CC[k] && CC[k].name === want) { cv = CC[k]; break; }
          }
        }
        var pf = elg2ParseObj(cv, o);
        var r = elg2Verify(cv, pf);
        var lines = [
          '══ GG18 Π^elog 验证结果 ══',
          '曲线：' + cv.name + '（阶 q 约 ' + cv.n.toString(2).length + ' 位）',
          '',
          '挑战自洽（Fiat–Shamir）：' + (r.checks.challenge ? '✓' : '✗'),
          '① Z·G == A + e·L：' + (r.checks.eqL ? '✓' : '✗'),
          '② U·G + Z·X == Nc + e·M：' + (r.checks.eqM ? '✓' : '✗'),
          '③ U·H == B + e·Y：' + (r.checks.eqY ? '✓' : '✗'),
          '',
          r.ok ? '结论：证明有效 —— 密文 E 中的明文 y 与承诺点 Y 中的 y 是同一个值（y 与 λ 未泄露）'
               : '结论：证明无效 —— ' + r.why.join('；')
        ];
        return lines.join('\n');
      }
    });

    function parseScalar(s, cv, name) {
      var v;
      if (/^0x[0-9a-fA-F]+$/.test(s)) v = BigInt(s);
      else if (/^-?\d+$/.test(s)) v = BigInt(s);
      else throw new Error(name + ' 必须是十进制整数或 0x 十六进制（收到 ' + s.slice(0, 40) + '）');
      return ((v % cv.n) + cv.n) % cv.n;
    }
  }
})();

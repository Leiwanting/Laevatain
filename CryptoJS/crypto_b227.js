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

(function () {
  'use strict';
  function H(s) { return hexToBytes(String(s).replace(/[\s,:_-]/g, '')); }
  function XH(b) { return bytesToHex(b instanceof Uint8Array ? b : new Uint8Array(b)); }
  function BV(v) { return v instanceof Uint8Array ? v : new Uint8Array(v); }
  function Z(n) { return new Uint8Array(n); }
const RC=[0x01,0x03,0x07,0x0F,0x1F,0x3E,0x3D,0x3B,0x37,0x2F,0x1E,0x3C,0x39,0x33,0x27,0x0E,0x1D,0x3A,0x35,0x2B,0x16,0x2C,0x18,0x30,0x21,0x02,0x05,0x0B,0x17,0x2E,0x1C,0x38,0x31,0x23,0x06,0x0D,0x1B,0x36,0x2D,0x1A];
const M16=x=>x&0xffff, M32=x=>x>>>0;
function rowperm(S,B0,B1,B2,B3){let T=0;for(let b=0;b<8;b++){
 T|=((S>>>(4*b+0))&1)<<(b+8*B0);T|=((S>>>(4*b+1))&1)<<(b+8*B1);
 T|=((S>>>(4*b+2))&1)<<(b+8*B2);T|=((S>>>(4*b+3))&1)<<(b+8*B3);}return T>>>0;}
function giftb128(P,K){
 let S=[0,0,0,0],W=[0,0,0,0,0,0,0,0],i,r;
 for(i=0;i<4;i++)S[i]=M32((P[4*i]<<24)|(P[4*i+1]<<16)|(P[4*i+2]<<8)|P[4*i+3]);
 for(i=0;i<8;i++)W[i]=M16((K[2*i]<<8)|K[2*i+1]);
 for(r=0;r<40;r++){
  S[1]^=S[0]&S[2];S[0]^=S[1]&S[3];S[2]^=S[0]|S[1];S[3]^=S[2];S[1]^=S[3];S[3]^=0xffffffff;S[2]^=S[0]&S[1];
  S[0]>>>=0;S[1]>>>=0;S[2]>>>=0;S[3]>>>=0;
  let T=S[0];S[0]=S[3];S[3]=T;
  S[0]=rowperm(S[0],0,3,2,1);S[1]=rowperm(S[1],1,0,3,2);S[2]=rowperm(S[2],2,1,0,3);S[3]=rowperm(S[3],3,2,1,0);
  S[2]^=M32((W[2]<<16)|W[3]);S[1]^=M32((W[6]<<16)|W[7]);S[3]^=M32(0x80000000^RC[r]);
  S[1]>>>=0;S[2]>>>=0;S[3]>>>=0;
  const T6=M16((W[6]>>>2)|(W[6]<<14)),T7=M16((W[7]>>>12)|(W[7]<<4));
  W[7]=W[5];W[6]=W[4];W[5]=W[3];W[4]=W[2];W[3]=W[1];W[2]=W[0];W[1]=T7;W[0]=T6;
 }
 const C=new Uint8Array(16);for(i=0;i<4;i++){C[4*i]=S[i]>>>24;C[4*i+1]=S[i]>>>16;C[4*i+2]=S[i]>>>8;C[4*i+3]=S[i]&255;}
 return C;
}
function dbl(s){const t=new Uint8Array(8);for(let i=0;i<7;i++)t[i]=((s[i]<<1)|(s[i+1]>>>7))&255;t[7]=((s[7]<<1)^((s[0]>>>7)*27))&255;return t;}
function trp(s){const t=dbl(s),o=new Uint8Array(8);for(let i=0;i<8;i++)o[i]=s[i]^t[i];return o;}
function G(s){const t=new Uint8Array(16);for(let i=0;i<8;i++)t[i]=s[8+i];for(let i=0;i<7;i++)t[i+8]=((s[i]<<1)|(s[i+1]>>>7))&255;t[15]=((s[7]<<1)|(s[0]>>>7))&255;return t;}
function pad(s,n){const t=new Uint8Array(16);if(n===0)t[0]=0x80;else if(n<16){for(let i=0;i<n;i++)t[i]=s[i];t[n]=0x80;}else for(let i=0;i<16;i++)t[i]=s[i];return t;}
function xorn(d,a,b,n){for(let i=0;i<n;i++)d[i]=a[i]^b[i];}
function xorTop(d,s,off){for(let i=0;i<8;i++)d[i]=s[i]^off[i];for(let i=8;i<16;i++)d[i]=s[i];}
function pho1(inp,Y,M,n){const g=G(Y),pm=pad(M,n),o=new Uint8Array(16);xorn(o,g,pm,16);return o;}
function cofbEnc(k,n,a,m){
 let Y=giftb128(n,k),off=Y.subarray(0,8).slice();
 let inp=new Uint8Array(16),al=a.length,ap=0,ml=m.length,mp=0;
 const c=new Uint8Array(ml+16);let cp=0;
 while(al>16){inp=pho1(inp,Y,a.subarray(ap,ap+16),16);off=dbl(off);xorTop(inp,inp,off);Y=giftb128(inp,k);ap+=16;al-=16;}
 off=trp(off);if((al%16!==0)||a.length===0)off=trp(off);
 if(ml===0){off=trp(off);off=trp(off);}
 inp=pho1(inp,Y,a.subarray(ap),al);xorTop(inp,inp,off);Y=giftb128(inp,k);
 while(ml>16){off=dbl(off);
  const mi=m.subarray(mp,mp+16);xorn(c.subarray(cp,cp+16),Y,mi,16);
  inp=pho1(inp,Y,mi,16);xorTop(inp,inp,off);Y=giftb128(inp,k);
  mp+=16;cp+=16;ml-=16;}
 if(m.length!==0){off=trp(off);if(ml%16!==0)off=trp(off);
  const mi=m.subarray(mp,mp+ml);xorn(c.subarray(cp,cp+ml),Y,mi,ml);cp+=ml;
  inp=pho1(inp,Y,mi,ml);xorTop(inp,inp,off);Y=giftb128(inp,k);}
 c.set(Y,cp);return c;
}
function cofbDec(k,n,a,ct){
 if(ct.length<16)throw new Error('GIFT-COFB 密文需含 16 字节标签');
 const tag=ct.subarray(ct.length-16),c=ct.subarray(0,ct.length-16);
 const ml0=c.length;let Y=giftb128(n,k),off=Y.subarray(0,8).slice();
 let inp=new Uint8Array(16),al=a.length,ap=0,ml=ml0,cp=0;
 const m=new Uint8Array(ml0);
 while(al>16){inp=pho1(inp,Y,a.subarray(ap,ap+16),16);off=dbl(off);xorTop(inp,inp,off);Y=giftb128(inp,k);ap+=16;al-=16;}
 off=trp(off);if((al%16!==0)||a.length===0)off=trp(off);
 if(ml0===0){off=trp(off);off=trp(off);}
 inp=pho1(inp,Y,a.subarray(ap),al);xorTop(inp,inp,off);Y=giftb128(inp,k);
 while(ml>16){off=dbl(off);
  const ci=c.subarray(cp,cp+16);xorn(m.subarray(cp,cp+16),Y,ci,16);
  inp=pho1(inp,Y,m.subarray(cp,cp+16),16);xorTop(inp,inp,off);Y=giftb128(inp,k);
  cp+=16;ml-=16;}
 if(ml0!==0){off=trp(off);if(ml%16!==0)off=trp(off);
  const ci=c.subarray(cp,cp+ml);xorn(m.subarray(cp,cp+ml),Y,ci,ml);
  inp=pho1(inp,Y,m.subarray(cp,cp+ml),ml);xorTop(inp,inp,off);Y=giftb128(inp,k);}
 let d=0;for(let i=0;i<16;i++)d|=Y[i]^tag[i];
 if(d!==0)throw new Error('GIFT-COFB 认证失败：标签/密文/AD/密钥被篡改');
 return m;
}

  
  if (typeof window !== 'undefined') window.__b227Test = {
    giftb128: giftb128, cofbEnc: cofbEnc, cofbDec: cofbDec
  };

  
  function parts(k, p) {
    var s = String(p || '').split(':');
    var q = { k: H(k), n: s[0] ? H(s[0]) : Z(16), a: s[1] ? H(s[1]) : Z(0) };
    /* A short key/nonce used to leave undefined entries that silently became
       zero inside GIFT-128, so different inputs produced the same ciphertext. */
    if (q.k.length !== 16) throw new Error('GIFT-COFB 密钥需 16 字节（32 位 Hex），当前 ' + q.k.length);
    if (q.n.length !== 16) throw new Error('GIFT-COFB nonce 需 16 字节（32 位 Hex），当前 ' + q.n.length);
    return q;
  }

  
  reg({ id: 'gift-cofb', name: 'GIFT-COFB（NIST LWC 决赛 AEAD）', group: '认证加密', key: true, param: true,
    keyLabel: '密钥（Hex，16 字节）',
    paramLabel: 'nonce:AD（Hex 两段，nonce 16 字节，AD 可空）', oneway: false,
    info: 'GIFT-COFB（Banik 等，NIST LWC 决赛提交包 / v1.1 规格 §2.5）：COFB（COmbined FeedBack）'
        + '模式 + GIFT-128，128 位密钥 / 128 位 nonce / 128 位标签，rate 1、逆免除密、状态 1.5n+k。'
        + 'G 反馈为「Y[2] ‖ Y[1]<<<1」，GF(2^64)（x^64+x^4+x^3+x+1）里 2=α、3=1+α 倍乘 mask，'
        + 'Pad 10*，AD/消息末块以 3^2 域分离，标签为最后一次 E_K 输出。'
        + '官方 LWC_AEAD_KAT_128_128.txt **1089 条全量逐字节通过**，并由官方 ref/encrypt.c '
        + '编译的 C 参考实现独立裁判复核。参数格式「nonceHex:ADHex」，输出密文‖标签（Hex）；'
        + '认证失败明确报错，绝不返回未验证明文。'
        + '注意：项目既有 gift128 内核与本参考实现字节序不同，本条目自带校准内核，不兼容其他 gift128 产物。',
    enc: function (b, k, p) { var q = parts(k, p);
      return bytesOut(cofbEnc(q.k, q.n, q.a, typeof b === 'string' ? H(b) : BV(b)), 'hex'); },
    dec: function (b, k, p) { var q = parts(k, p);
      return bytesOut(cofbDec(q.k, q.n, q.a, typeof b === 'string' ? H(b) : BV(b)), 'hex'); } });
})();

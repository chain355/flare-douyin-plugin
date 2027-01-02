"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/jsbn/index.js
  var require_jsbn = __commonJS({
    "node_modules/jsbn/index.js"(exports, module) {
      (function() {
        var dbits;
        var canary = 244837814094590;
        var j_lm = (canary & 16777215) == 15715070;
        function BigInteger(a, b, c) {
          if (a != null)
            if ("number" == typeof a) this.fromNumber(a, b, c);
            else if (b == null && "string" != typeof a) this.fromString(a, 256);
            else this.fromString(a, b);
        }
        function nbi() {
          return new BigInteger(null);
        }
        function am1(i, x, w, j, c, n) {
          while (--n >= 0) {
            var v = x * this[i++] + w[j] + c;
            c = Math.floor(v / 67108864);
            w[j++] = v & 67108863;
          }
          return c;
        }
        function am2(i, x, w, j, c, n) {
          var xl = x & 32767, xh = x >> 15;
          while (--n >= 0) {
            var l = this[i] & 32767;
            var h = this[i++] >> 15;
            var m = xh * l + h * xl;
            l = xl * l + ((m & 32767) << 15) + w[j] + (c & 1073741823);
            c = (l >>> 30) + (m >>> 15) + xh * h + (c >>> 30);
            w[j++] = l & 1073741823;
          }
          return c;
        }
        function am3(i, x, w, j, c, n) {
          var xl = x & 16383, xh = x >> 14;
          while (--n >= 0) {
            var l = this[i] & 16383;
            var h = this[i++] >> 14;
            var m = xh * l + h * xl;
            l = xl * l + ((m & 16383) << 14) + w[j] + c;
            c = (l >> 28) + (m >> 14) + xh * h;
            w[j++] = l & 268435455;
          }
          return c;
        }
        var inBrowser = typeof navigator !== "undefined";
        if (inBrowser && j_lm && navigator.appName == "Microsoft Internet Explorer") {
          BigInteger.prototype.am = am2;
          dbits = 30;
        } else if (inBrowser && j_lm && navigator.appName != "Netscape") {
          BigInteger.prototype.am = am1;
          dbits = 26;
        } else {
          BigInteger.prototype.am = am3;
          dbits = 28;
        }
        BigInteger.prototype.DB = dbits;
        BigInteger.prototype.DM = (1 << dbits) - 1;
        BigInteger.prototype.DV = 1 << dbits;
        var BI_FP = 52;
        BigInteger.prototype.FV = Math.pow(2, BI_FP);
        BigInteger.prototype.F1 = BI_FP - dbits;
        BigInteger.prototype.F2 = 2 * dbits - BI_FP;
        var BI_RM = "0123456789abcdefghijklmnopqrstuvwxyz";
        var BI_RC = new Array();
        var rr, vv;
        rr = "0".charCodeAt(0);
        for (vv = 0; vv <= 9; ++vv) BI_RC[rr++] = vv;
        rr = "a".charCodeAt(0);
        for (vv = 10; vv < 36; ++vv) BI_RC[rr++] = vv;
        rr = "A".charCodeAt(0);
        for (vv = 10; vv < 36; ++vv) BI_RC[rr++] = vv;
        function int2char(n) {
          return BI_RM.charAt(n);
        }
        function intAt(s, i) {
          var c = BI_RC[s.charCodeAt(i)];
          return c == null ? -1 : c;
        }
        function bnpCopyTo(r) {
          for (var i = this.t - 1; i >= 0; --i) r[i] = this[i];
          r.t = this.t;
          r.s = this.s;
        }
        function bnpFromInt(x) {
          this.t = 1;
          this.s = x < 0 ? -1 : 0;
          if (x > 0) this[0] = x;
          else if (x < -1) this[0] = x + this.DV;
          else this.t = 0;
        }
        function nbv(i) {
          var r = nbi();
          r.fromInt(i);
          return r;
        }
        function bnpFromString(s, b) {
          var k;
          if (b == 16) k = 4;
          else if (b == 8) k = 3;
          else if (b == 256) k = 8;
          else if (b == 2) k = 1;
          else if (b == 32) k = 5;
          else if (b == 4) k = 2;
          else {
            this.fromRadix(s, b);
            return;
          }
          this.t = 0;
          this.s = 0;
          var i = s.length, mi = false, sh = 0;
          while (--i >= 0) {
            var x = k == 8 ? s[i] & 255 : intAt(s, i);
            if (x < 0) {
              if (s.charAt(i) == "-") mi = true;
              continue;
            }
            mi = false;
            if (sh == 0)
              this[this.t++] = x;
            else if (sh + k > this.DB) {
              this[this.t - 1] |= (x & (1 << this.DB - sh) - 1) << sh;
              this[this.t++] = x >> this.DB - sh;
            } else
              this[this.t - 1] |= x << sh;
            sh += k;
            if (sh >= this.DB) sh -= this.DB;
          }
          if (k == 8 && (s[0] & 128) != 0) {
            this.s = -1;
            if (sh > 0) this[this.t - 1] |= (1 << this.DB - sh) - 1 << sh;
          }
          this.clamp();
          if (mi) BigInteger.ZERO.subTo(this, this);
        }
        function bnpClamp() {
          var c = this.s & this.DM;
          while (this.t > 0 && this[this.t - 1] == c) --this.t;
        }
        function bnToString(b) {
          if (this.s < 0) return "-" + this.negate().toString(b);
          var k;
          if (b == 16) k = 4;
          else if (b == 8) k = 3;
          else if (b == 2) k = 1;
          else if (b == 32) k = 5;
          else if (b == 4) k = 2;
          else return this.toRadix(b);
          var km = (1 << k) - 1, d, m = false, r = "", i = this.t;
          var p = this.DB - i * this.DB % k;
          if (i-- > 0) {
            if (p < this.DB && (d = this[i] >> p) > 0) {
              m = true;
              r = int2char(d);
            }
            while (i >= 0) {
              if (p < k) {
                d = (this[i] & (1 << p) - 1) << k - p;
                d |= this[--i] >> (p += this.DB - k);
              } else {
                d = this[i] >> (p -= k) & km;
                if (p <= 0) {
                  p += this.DB;
                  --i;
                }
              }
              if (d > 0) m = true;
              if (m) r += int2char(d);
            }
          }
          return m ? r : "0";
        }
        function bnNegate() {
          var r = nbi();
          BigInteger.ZERO.subTo(this, r);
          return r;
        }
        function bnAbs() {
          return this.s < 0 ? this.negate() : this;
        }
        function bnCompareTo(a) {
          var r = this.s - a.s;
          if (r != 0) return r;
          var i = this.t;
          r = i - a.t;
          if (r != 0) return this.s < 0 ? -r : r;
          while (--i >= 0) if ((r = this[i] - a[i]) != 0) return r;
          return 0;
        }
        function nbits(x) {
          var r = 1, t2;
          if ((t2 = x >>> 16) != 0) {
            x = t2;
            r += 16;
          }
          if ((t2 = x >> 8) != 0) {
            x = t2;
            r += 8;
          }
          if ((t2 = x >> 4) != 0) {
            x = t2;
            r += 4;
          }
          if ((t2 = x >> 2) != 0) {
            x = t2;
            r += 2;
          }
          if ((t2 = x >> 1) != 0) {
            x = t2;
            r += 1;
          }
          return r;
        }
        function bnBitLength() {
          if (this.t <= 0) return 0;
          return this.DB * (this.t - 1) + nbits(this[this.t - 1] ^ this.s & this.DM);
        }
        function bnpDLShiftTo(n, r) {
          var i;
          for (i = this.t - 1; i >= 0; --i) r[i + n] = this[i];
          for (i = n - 1; i >= 0; --i) r[i] = 0;
          r.t = this.t + n;
          r.s = this.s;
        }
        function bnpDRShiftTo(n, r) {
          for (var i = n; i < this.t; ++i) r[i - n] = this[i];
          r.t = Math.max(this.t - n, 0);
          r.s = this.s;
        }
        function bnpLShiftTo(n, r) {
          var bs = n % this.DB;
          var cbs = this.DB - bs;
          var bm = (1 << cbs) - 1;
          var ds = Math.floor(n / this.DB), c = this.s << bs & this.DM, i;
          for (i = this.t - 1; i >= 0; --i) {
            r[i + ds + 1] = this[i] >> cbs | c;
            c = (this[i] & bm) << bs;
          }
          for (i = ds - 1; i >= 0; --i) r[i] = 0;
          r[ds] = c;
          r.t = this.t + ds + 1;
          r.s = this.s;
          r.clamp();
        }
        function bnpRShiftTo(n, r) {
          r.s = this.s;
          var ds = Math.floor(n / this.DB);
          if (ds >= this.t) {
            r.t = 0;
            return;
          }
          var bs = n % this.DB;
          var cbs = this.DB - bs;
          var bm = (1 << bs) - 1;
          r[0] = this[ds] >> bs;
          for (var i = ds + 1; i < this.t; ++i) {
            r[i - ds - 1] |= (this[i] & bm) << cbs;
            r[i - ds] = this[i] >> bs;
          }
          if (bs > 0) r[this.t - ds - 1] |= (this.s & bm) << cbs;
          r.t = this.t - ds;
          r.clamp();
        }
        function bnpSubTo(a, r) {
          var i = 0, c = 0, m = Math.min(a.t, this.t);
          while (i < m) {
            c += this[i] - a[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          if (a.t < this.t) {
            c -= a.s;
            while (i < this.t) {
              c += this[i];
              r[i++] = c & this.DM;
              c >>= this.DB;
            }
            c += this.s;
          } else {
            c += this.s;
            while (i < a.t) {
              c -= a[i];
              r[i++] = c & this.DM;
              c >>= this.DB;
            }
            c -= a.s;
          }
          r.s = c < 0 ? -1 : 0;
          if (c < -1) r[i++] = this.DV + c;
          else if (c > 0) r[i++] = c;
          r.t = i;
          r.clamp();
        }
        function bnpMultiplyTo(a, r) {
          var x = this.abs(), y = a.abs();
          var i = x.t;
          r.t = i + y.t;
          while (--i >= 0) r[i] = 0;
          for (i = 0; i < y.t; ++i) r[i + x.t] = x.am(0, y[i], r, i, 0, x.t);
          r.s = 0;
          r.clamp();
          if (this.s != a.s) BigInteger.ZERO.subTo(r, r);
        }
        function bnpSquareTo(r) {
          var x = this.abs();
          var i = r.t = 2 * x.t;
          while (--i >= 0) r[i] = 0;
          for (i = 0; i < x.t - 1; ++i) {
            var c = x.am(i, x[i], r, 2 * i, 0, 1);
            if ((r[i + x.t] += x.am(i + 1, 2 * x[i], r, 2 * i + 1, c, x.t - i - 1)) >= x.DV) {
              r[i + x.t] -= x.DV;
              r[i + x.t + 1] = 1;
            }
          }
          if (r.t > 0) r[r.t - 1] += x.am(i, x[i], r, 2 * i, 0, 1);
          r.s = 0;
          r.clamp();
        }
        function bnpDivRemTo(m, q, r) {
          var pm = m.abs();
          if (pm.t <= 0) return;
          var pt = this.abs();
          if (pt.t < pm.t) {
            if (q != null) q.fromInt(0);
            if (r != null) this.copyTo(r);
            return;
          }
          if (r == null) r = nbi();
          var y = nbi(), ts = this.s, ms = m.s;
          var nsh = this.DB - nbits(pm[pm.t - 1]);
          if (nsh > 0) {
            pm.lShiftTo(nsh, y);
            pt.lShiftTo(nsh, r);
          } else {
            pm.copyTo(y);
            pt.copyTo(r);
          }
          var ys = y.t;
          var y0 = y[ys - 1];
          if (y0 == 0) return;
          var yt = y0 * (1 << this.F1) + (ys > 1 ? y[ys - 2] >> this.F2 : 0);
          var d1 = this.FV / yt, d2 = (1 << this.F1) / yt, e = 1 << this.F2;
          var i = r.t, j = i - ys, t2 = q == null ? nbi() : q;
          y.dlShiftTo(j, t2);
          if (r.compareTo(t2) >= 0) {
            r[r.t++] = 1;
            r.subTo(t2, r);
          }
          BigInteger.ONE.dlShiftTo(ys, t2);
          t2.subTo(y, y);
          while (y.t < ys) y[y.t++] = 0;
          while (--j >= 0) {
            var qd = r[--i] == y0 ? this.DM : Math.floor(r[i] * d1 + (r[i - 1] + e) * d2);
            if ((r[i] += y.am(0, qd, r, j, 0, ys)) < qd) {
              y.dlShiftTo(j, t2);
              r.subTo(t2, r);
              while (r[i] < --qd) r.subTo(t2, r);
            }
          }
          if (q != null) {
            r.drShiftTo(ys, q);
            if (ts != ms) BigInteger.ZERO.subTo(q, q);
          }
          r.t = ys;
          r.clamp();
          if (nsh > 0) r.rShiftTo(nsh, r);
          if (ts < 0) BigInteger.ZERO.subTo(r, r);
        }
        function bnMod(a) {
          var r = nbi();
          this.abs().divRemTo(a, null, r);
          if (this.s < 0 && r.compareTo(BigInteger.ZERO) > 0) a.subTo(r, r);
          return r;
        }
        function Classic(m) {
          this.m = m;
        }
        function cConvert(x) {
          if (x.s < 0 || x.compareTo(this.m) >= 0) return x.mod(this.m);
          else return x;
        }
        function cRevert(x) {
          return x;
        }
        function cReduce(x) {
          x.divRemTo(this.m, null, x);
        }
        function cMulTo(x, y, r) {
          x.multiplyTo(y, r);
          this.reduce(r);
        }
        function cSqrTo(x, r) {
          x.squareTo(r);
          this.reduce(r);
        }
        Classic.prototype.convert = cConvert;
        Classic.prototype.revert = cRevert;
        Classic.prototype.reduce = cReduce;
        Classic.prototype.mulTo = cMulTo;
        Classic.prototype.sqrTo = cSqrTo;
        function bnpInvDigit() {
          if (this.t < 1) return 0;
          var x = this[0];
          if ((x & 1) == 0) return 0;
          var y = x & 3;
          y = y * (2 - (x & 15) * y) & 15;
          y = y * (2 - (x & 255) * y) & 255;
          y = y * (2 - ((x & 65535) * y & 65535)) & 65535;
          y = y * (2 - x * y % this.DV) % this.DV;
          return y > 0 ? this.DV - y : -y;
        }
        function Montgomery(m) {
          this.m = m;
          this.mp = m.invDigit();
          this.mpl = this.mp & 32767;
          this.mph = this.mp >> 15;
          this.um = (1 << m.DB - 15) - 1;
          this.mt2 = 2 * m.t;
        }
        function montConvert(x) {
          var r = nbi();
          x.abs().dlShiftTo(this.m.t, r);
          r.divRemTo(this.m, null, r);
          if (x.s < 0 && r.compareTo(BigInteger.ZERO) > 0) this.m.subTo(r, r);
          return r;
        }
        function montRevert(x) {
          var r = nbi();
          x.copyTo(r);
          this.reduce(r);
          return r;
        }
        function montReduce(x) {
          while (x.t <= this.mt2)
            x[x.t++] = 0;
          for (var i = 0; i < this.m.t; ++i) {
            var j = x[i] & 32767;
            var u0 = j * this.mpl + ((j * this.mph + (x[i] >> 15) * this.mpl & this.um) << 15) & x.DM;
            j = i + this.m.t;
            x[j] += this.m.am(0, u0, x, i, 0, this.m.t);
            while (x[j] >= x.DV) {
              x[j] -= x.DV;
              x[++j]++;
            }
          }
          x.clamp();
          x.drShiftTo(this.m.t, x);
          if (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
        }
        function montSqrTo(x, r) {
          x.squareTo(r);
          this.reduce(r);
        }
        function montMulTo(x, y, r) {
          x.multiplyTo(y, r);
          this.reduce(r);
        }
        Montgomery.prototype.convert = montConvert;
        Montgomery.prototype.revert = montRevert;
        Montgomery.prototype.reduce = montReduce;
        Montgomery.prototype.mulTo = montMulTo;
        Montgomery.prototype.sqrTo = montSqrTo;
        function bnpIsEven() {
          return (this.t > 0 ? this[0] & 1 : this.s) == 0;
        }
        function bnpExp(e, z2) {
          if (e > 4294967295 || e < 1) return BigInteger.ONE;
          var r = nbi(), r2 = nbi(), g = z2.convert(this), i = nbits(e) - 1;
          g.copyTo(r);
          while (--i >= 0) {
            z2.sqrTo(r, r2);
            if ((e & 1 << i) > 0) z2.mulTo(r2, g, r);
            else {
              var t2 = r;
              r = r2;
              r2 = t2;
            }
          }
          return z2.revert(r);
        }
        function bnModPowInt(e, m) {
          var z2;
          if (e < 256 || m.isEven()) z2 = new Classic(m);
          else z2 = new Montgomery(m);
          return this.exp(e, z2);
        }
        BigInteger.prototype.copyTo = bnpCopyTo;
        BigInteger.prototype.fromInt = bnpFromInt;
        BigInteger.prototype.fromString = bnpFromString;
        BigInteger.prototype.clamp = bnpClamp;
        BigInteger.prototype.dlShiftTo = bnpDLShiftTo;
        BigInteger.prototype.drShiftTo = bnpDRShiftTo;
        BigInteger.prototype.lShiftTo = bnpLShiftTo;
        BigInteger.prototype.rShiftTo = bnpRShiftTo;
        BigInteger.prototype.subTo = bnpSubTo;
        BigInteger.prototype.multiplyTo = bnpMultiplyTo;
        BigInteger.prototype.squareTo = bnpSquareTo;
        BigInteger.prototype.divRemTo = bnpDivRemTo;
        BigInteger.prototype.invDigit = bnpInvDigit;
        BigInteger.prototype.isEven = bnpIsEven;
        BigInteger.prototype.exp = bnpExp;
        BigInteger.prototype.toString = bnToString;
        BigInteger.prototype.negate = bnNegate;
        BigInteger.prototype.abs = bnAbs;
        BigInteger.prototype.compareTo = bnCompareTo;
        BigInteger.prototype.bitLength = bnBitLength;
        BigInteger.prototype.mod = bnMod;
        BigInteger.prototype.modPowInt = bnModPowInt;
        BigInteger.ZERO = nbv(0);
        BigInteger.ONE = nbv(1);
        function bnClone() {
          var r = nbi();
          this.copyTo(r);
          return r;
        }
        function bnIntValue() {
          if (this.s < 0) {
            if (this.t == 1) return this[0] - this.DV;
            else if (this.t == 0) return -1;
          } else if (this.t == 1) return this[0];
          else if (this.t == 0) return 0;
          return (this[1] & (1 << 32 - this.DB) - 1) << this.DB | this[0];
        }
        function bnByteValue() {
          return this.t == 0 ? this.s : this[0] << 24 >> 24;
        }
        function bnShortValue() {
          return this.t == 0 ? this.s : this[0] << 16 >> 16;
        }
        function bnpChunkSize(r) {
          return Math.floor(Math.LN2 * this.DB / Math.log(r));
        }
        function bnSigNum() {
          if (this.s < 0) return -1;
          else if (this.t <= 0 || this.t == 1 && this[0] <= 0) return 0;
          else return 1;
        }
        function bnpToRadix(b) {
          if (b == null) b = 10;
          if (this.signum() == 0 || b < 2 || b > 36) return "0";
          var cs = this.chunkSize(b);
          var a = Math.pow(b, cs);
          var d = nbv(a), y = nbi(), z2 = nbi(), r = "";
          this.divRemTo(d, y, z2);
          while (y.signum() > 0) {
            r = (a + z2.intValue()).toString(b).substr(1) + r;
            y.divRemTo(d, y, z2);
          }
          return z2.intValue().toString(b) + r;
        }
        function bnpFromRadix(s, b) {
          this.fromInt(0);
          if (b == null) b = 10;
          var cs = this.chunkSize(b);
          var d = Math.pow(b, cs), mi = false, j = 0, w = 0;
          for (var i = 0; i < s.length; ++i) {
            var x = intAt(s, i);
            if (x < 0) {
              if (s.charAt(i) == "-" && this.signum() == 0) mi = true;
              continue;
            }
            w = b * w + x;
            if (++j >= cs) {
              this.dMultiply(d);
              this.dAddOffset(w, 0);
              j = 0;
              w = 0;
            }
          }
          if (j > 0) {
            this.dMultiply(Math.pow(b, j));
            this.dAddOffset(w, 0);
          }
          if (mi) BigInteger.ZERO.subTo(this, this);
        }
        function bnpFromNumber(a, b, c) {
          if ("number" == typeof b) {
            if (a < 2) this.fromInt(1);
            else {
              this.fromNumber(a, c);
              if (!this.testBit(a - 1))
                this.bitwiseTo(BigInteger.ONE.shiftLeft(a - 1), op_or, this);
              if (this.isEven()) this.dAddOffset(1, 0);
              while (!this.isProbablePrime(b)) {
                this.dAddOffset(2, 0);
                if (this.bitLength() > a) this.subTo(BigInteger.ONE.shiftLeft(a - 1), this);
              }
            }
          } else {
            var x = new Array(), t2 = a & 7;
            x.length = (a >> 3) + 1;
            b.nextBytes(x);
            if (t2 > 0) x[0] &= (1 << t2) - 1;
            else x[0] = 0;
            this.fromString(x, 256);
          }
        }
        function bnToByteArray() {
          var i = this.t, r = new Array();
          r[0] = this.s;
          var p = this.DB - i * this.DB % 8, d, k = 0;
          if (i-- > 0) {
            if (p < this.DB && (d = this[i] >> p) != (this.s & this.DM) >> p)
              r[k++] = d | this.s << this.DB - p;
            while (i >= 0) {
              if (p < 8) {
                d = (this[i] & (1 << p) - 1) << 8 - p;
                d |= this[--i] >> (p += this.DB - 8);
              } else {
                d = this[i] >> (p -= 8) & 255;
                if (p <= 0) {
                  p += this.DB;
                  --i;
                }
              }
              if ((d & 128) != 0) d |= -256;
              if (k == 0 && (this.s & 128) != (d & 128)) ++k;
              if (k > 0 || d != this.s) r[k++] = d;
            }
          }
          return r;
        }
        function bnEquals(a) {
          return this.compareTo(a) == 0;
        }
        function bnMin(a) {
          return this.compareTo(a) < 0 ? this : a;
        }
        function bnMax(a) {
          return this.compareTo(a) > 0 ? this : a;
        }
        function bnpBitwiseTo(a, op, r) {
          var i, f, m = Math.min(a.t, this.t);
          for (i = 0; i < m; ++i) r[i] = op(this[i], a[i]);
          if (a.t < this.t) {
            f = a.s & this.DM;
            for (i = m; i < this.t; ++i) r[i] = op(this[i], f);
            r.t = this.t;
          } else {
            f = this.s & this.DM;
            for (i = m; i < a.t; ++i) r[i] = op(f, a[i]);
            r.t = a.t;
          }
          r.s = op(this.s, a.s);
          r.clamp();
        }
        function op_and(x, y) {
          return x & y;
        }
        function bnAnd(a) {
          var r = nbi();
          this.bitwiseTo(a, op_and, r);
          return r;
        }
        function op_or(x, y) {
          return x | y;
        }
        function bnOr(a) {
          var r = nbi();
          this.bitwiseTo(a, op_or, r);
          return r;
        }
        function op_xor(x, y) {
          return x ^ y;
        }
        function bnXor(a) {
          var r = nbi();
          this.bitwiseTo(a, op_xor, r);
          return r;
        }
        function op_andnot(x, y) {
          return x & ~y;
        }
        function bnAndNot(a) {
          var r = nbi();
          this.bitwiseTo(a, op_andnot, r);
          return r;
        }
        function bnNot() {
          var r = nbi();
          for (var i = 0; i < this.t; ++i) r[i] = this.DM & ~this[i];
          r.t = this.t;
          r.s = ~this.s;
          return r;
        }
        function bnShiftLeft(n) {
          var r = nbi();
          if (n < 0) this.rShiftTo(-n, r);
          else this.lShiftTo(n, r);
          return r;
        }
        function bnShiftRight(n) {
          var r = nbi();
          if (n < 0) this.lShiftTo(-n, r);
          else this.rShiftTo(n, r);
          return r;
        }
        function lbit(x) {
          if (x == 0) return -1;
          var r = 0;
          if ((x & 65535) == 0) {
            x >>= 16;
            r += 16;
          }
          if ((x & 255) == 0) {
            x >>= 8;
            r += 8;
          }
          if ((x & 15) == 0) {
            x >>= 4;
            r += 4;
          }
          if ((x & 3) == 0) {
            x >>= 2;
            r += 2;
          }
          if ((x & 1) == 0) ++r;
          return r;
        }
        function bnGetLowestSetBit() {
          for (var i = 0; i < this.t; ++i)
            if (this[i] != 0) return i * this.DB + lbit(this[i]);
          if (this.s < 0) return this.t * this.DB;
          return -1;
        }
        function cbit(x) {
          var r = 0;
          while (x != 0) {
            x &= x - 1;
            ++r;
          }
          return r;
        }
        function bnBitCount() {
          var r = 0, x = this.s & this.DM;
          for (var i = 0; i < this.t; ++i) r += cbit(this[i] ^ x);
          return r;
        }
        function bnTestBit(n) {
          var j = Math.floor(n / this.DB);
          if (j >= this.t) return this.s != 0;
          return (this[j] & 1 << n % this.DB) != 0;
        }
        function bnpChangeBit(n, op) {
          var r = BigInteger.ONE.shiftLeft(n);
          this.bitwiseTo(r, op, r);
          return r;
        }
        function bnSetBit(n) {
          return this.changeBit(n, op_or);
        }
        function bnClearBit(n) {
          return this.changeBit(n, op_andnot);
        }
        function bnFlipBit(n) {
          return this.changeBit(n, op_xor);
        }
        function bnpAddTo(a, r) {
          var i = 0, c = 0, m = Math.min(a.t, this.t);
          while (i < m) {
            c += this[i] + a[i];
            r[i++] = c & this.DM;
            c >>= this.DB;
          }
          if (a.t < this.t) {
            c += a.s;
            while (i < this.t) {
              c += this[i];
              r[i++] = c & this.DM;
              c >>= this.DB;
            }
            c += this.s;
          } else {
            c += this.s;
            while (i < a.t) {
              c += a[i];
              r[i++] = c & this.DM;
              c >>= this.DB;
            }
            c += a.s;
          }
          r.s = c < 0 ? -1 : 0;
          if (c > 0) r[i++] = c;
          else if (c < -1) r[i++] = this.DV + c;
          r.t = i;
          r.clamp();
        }
        function bnAdd(a) {
          var r = nbi();
          this.addTo(a, r);
          return r;
        }
        function bnSubtract(a) {
          var r = nbi();
          this.subTo(a, r);
          return r;
        }
        function bnMultiply(a) {
          var r = nbi();
          this.multiplyTo(a, r);
          return r;
        }
        function bnSquare() {
          var r = nbi();
          this.squareTo(r);
          return r;
        }
        function bnDivide(a) {
          var r = nbi();
          this.divRemTo(a, r, null);
          return r;
        }
        function bnRemainder(a) {
          var r = nbi();
          this.divRemTo(a, null, r);
          return r;
        }
        function bnDivideAndRemainder(a) {
          var q = nbi(), r = nbi();
          this.divRemTo(a, q, r);
          return new Array(q, r);
        }
        function bnpDMultiply(n) {
          this[this.t] = this.am(0, n - 1, this, 0, 0, this.t);
          ++this.t;
          this.clamp();
        }
        function bnpDAddOffset(n, w) {
          if (n == 0) return;
          while (this.t <= w) this[this.t++] = 0;
          this[w] += n;
          while (this[w] >= this.DV) {
            this[w] -= this.DV;
            if (++w >= this.t) this[this.t++] = 0;
            ++this[w];
          }
        }
        function NullExp() {
        }
        function nNop(x) {
          return x;
        }
        function nMulTo(x, y, r) {
          x.multiplyTo(y, r);
        }
        function nSqrTo(x, r) {
          x.squareTo(r);
        }
        NullExp.prototype.convert = nNop;
        NullExp.prototype.revert = nNop;
        NullExp.prototype.mulTo = nMulTo;
        NullExp.prototype.sqrTo = nSqrTo;
        function bnPow(e) {
          return this.exp(e, new NullExp());
        }
        function bnpMultiplyLowerTo(a, n, r) {
          var i = Math.min(this.t + a.t, n);
          r.s = 0;
          r.t = i;
          while (i > 0) r[--i] = 0;
          var j;
          for (j = r.t - this.t; i < j; ++i) r[i + this.t] = this.am(0, a[i], r, i, 0, this.t);
          for (j = Math.min(a.t, n); i < j; ++i) this.am(0, a[i], r, i, 0, n - i);
          r.clamp();
        }
        function bnpMultiplyUpperTo(a, n, r) {
          --n;
          var i = r.t = this.t + a.t - n;
          r.s = 0;
          while (--i >= 0) r[i] = 0;
          for (i = Math.max(n - this.t, 0); i < a.t; ++i)
            r[this.t + i - n] = this.am(n - i, a[i], r, 0, 0, this.t + i - n);
          r.clamp();
          r.drShiftTo(1, r);
        }
        function Barrett(m) {
          this.r2 = nbi();
          this.q3 = nbi();
          BigInteger.ONE.dlShiftTo(2 * m.t, this.r2);
          this.mu = this.r2.divide(m);
          this.m = m;
        }
        function barrettConvert(x) {
          if (x.s < 0 || x.t > 2 * this.m.t) return x.mod(this.m);
          else if (x.compareTo(this.m) < 0) return x;
          else {
            var r = nbi();
            x.copyTo(r);
            this.reduce(r);
            return r;
          }
        }
        function barrettRevert(x) {
          return x;
        }
        function barrettReduce(x) {
          x.drShiftTo(this.m.t - 1, this.r2);
          if (x.t > this.m.t + 1) {
            x.t = this.m.t + 1;
            x.clamp();
          }
          this.mu.multiplyUpperTo(this.r2, this.m.t + 1, this.q3);
          this.m.multiplyLowerTo(this.q3, this.m.t + 1, this.r2);
          while (x.compareTo(this.r2) < 0) x.dAddOffset(1, this.m.t + 1);
          x.subTo(this.r2, x);
          while (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
        }
        function barrettSqrTo(x, r) {
          x.squareTo(r);
          this.reduce(r);
        }
        function barrettMulTo(x, y, r) {
          x.multiplyTo(y, r);
          this.reduce(r);
        }
        Barrett.prototype.convert = barrettConvert;
        Barrett.prototype.revert = barrettRevert;
        Barrett.prototype.reduce = barrettReduce;
        Barrett.prototype.mulTo = barrettMulTo;
        Barrett.prototype.sqrTo = barrettSqrTo;
        function bnModPow(e, m) {
          var i = e.bitLength(), k, r = nbv(1), z2;
          if (i <= 0) return r;
          else if (i < 18) k = 1;
          else if (i < 48) k = 3;
          else if (i < 144) k = 4;
          else if (i < 768) k = 5;
          else k = 6;
          if (i < 8)
            z2 = new Classic(m);
          else if (m.isEven())
            z2 = new Barrett(m);
          else
            z2 = new Montgomery(m);
          var g = new Array(), n = 3, k1 = k - 1, km = (1 << k) - 1;
          g[1] = z2.convert(this);
          if (k > 1) {
            var g2 = nbi();
            z2.sqrTo(g[1], g2);
            while (n <= km) {
              g[n] = nbi();
              z2.mulTo(g2, g[n - 2], g[n]);
              n += 2;
            }
          }
          var j = e.t - 1, w, is1 = true, r2 = nbi(), t2;
          i = nbits(e[j]) - 1;
          while (j >= 0) {
            if (i >= k1) w = e[j] >> i - k1 & km;
            else {
              w = (e[j] & (1 << i + 1) - 1) << k1 - i;
              if (j > 0) w |= e[j - 1] >> this.DB + i - k1;
            }
            n = k;
            while ((w & 1) == 0) {
              w >>= 1;
              --n;
            }
            if ((i -= n) < 0) {
              i += this.DB;
              --j;
            }
            if (is1) {
              g[w].copyTo(r);
              is1 = false;
            } else {
              while (n > 1) {
                z2.sqrTo(r, r2);
                z2.sqrTo(r2, r);
                n -= 2;
              }
              if (n > 0) z2.sqrTo(r, r2);
              else {
                t2 = r;
                r = r2;
                r2 = t2;
              }
              z2.mulTo(r2, g[w], r);
            }
            while (j >= 0 && (e[j] & 1 << i) == 0) {
              z2.sqrTo(r, r2);
              t2 = r;
              r = r2;
              r2 = t2;
              if (--i < 0) {
                i = this.DB - 1;
                --j;
              }
            }
          }
          return z2.revert(r);
        }
        function bnGCD(a) {
          var x = this.s < 0 ? this.negate() : this.clone();
          var y = a.s < 0 ? a.negate() : a.clone();
          if (x.compareTo(y) < 0) {
            var t2 = x;
            x = y;
            y = t2;
          }
          var i = x.getLowestSetBit(), g = y.getLowestSetBit();
          if (g < 0) return x;
          if (i < g) g = i;
          if (g > 0) {
            x.rShiftTo(g, x);
            y.rShiftTo(g, y);
          }
          while (x.signum() > 0) {
            if ((i = x.getLowestSetBit()) > 0) x.rShiftTo(i, x);
            if ((i = y.getLowestSetBit()) > 0) y.rShiftTo(i, y);
            if (x.compareTo(y) >= 0) {
              x.subTo(y, x);
              x.rShiftTo(1, x);
            } else {
              y.subTo(x, y);
              y.rShiftTo(1, y);
            }
          }
          if (g > 0) y.lShiftTo(g, y);
          return y;
        }
        function bnpModInt(n) {
          if (n <= 0) return 0;
          var d = this.DV % n, r = this.s < 0 ? n - 1 : 0;
          if (this.t > 0)
            if (d == 0) r = this[0] % n;
            else for (var i = this.t - 1; i >= 0; --i) r = (d * r + this[i]) % n;
          return r;
        }
        function bnModInverse(m) {
          var ac = m.isEven();
          if (this.isEven() && ac || m.signum() == 0) return BigInteger.ZERO;
          var u = m.clone(), v = this.clone();
          var a = nbv(1), b = nbv(0), c = nbv(0), d = nbv(1);
          while (u.signum() != 0) {
            while (u.isEven()) {
              u.rShiftTo(1, u);
              if (ac) {
                if (!a.isEven() || !b.isEven()) {
                  a.addTo(this, a);
                  b.subTo(m, b);
                }
                a.rShiftTo(1, a);
              } else if (!b.isEven()) b.subTo(m, b);
              b.rShiftTo(1, b);
            }
            while (v.isEven()) {
              v.rShiftTo(1, v);
              if (ac) {
                if (!c.isEven() || !d.isEven()) {
                  c.addTo(this, c);
                  d.subTo(m, d);
                }
                c.rShiftTo(1, c);
              } else if (!d.isEven()) d.subTo(m, d);
              d.rShiftTo(1, d);
            }
            if (u.compareTo(v) >= 0) {
              u.subTo(v, u);
              if (ac) a.subTo(c, a);
              b.subTo(d, b);
            } else {
              v.subTo(u, v);
              if (ac) c.subTo(a, c);
              d.subTo(b, d);
            }
          }
          if (v.compareTo(BigInteger.ONE) != 0) return BigInteger.ZERO;
          if (d.compareTo(m) >= 0) return d.subtract(m);
          if (d.signum() < 0) d.addTo(m, d);
          else return d;
          if (d.signum() < 0) return d.add(m);
          else return d;
        }
        var lowprimes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607, 613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701, 709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787, 797, 809, 811, 821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911, 919, 929, 937, 941, 947, 953, 967, 971, 977, 983, 991, 997];
        var lplim = (1 << 26) / lowprimes[lowprimes.length - 1];
        function bnIsProbablePrime(t2) {
          var i, x = this.abs();
          if (x.t == 1 && x[0] <= lowprimes[lowprimes.length - 1]) {
            for (i = 0; i < lowprimes.length; ++i)
              if (x[0] == lowprimes[i]) return true;
            return false;
          }
          if (x.isEven()) return false;
          i = 1;
          while (i < lowprimes.length) {
            var m = lowprimes[i], j = i + 1;
            while (j < lowprimes.length && m < lplim) m *= lowprimes[j++];
            m = x.modInt(m);
            while (i < j) if (m % lowprimes[i++] == 0) return false;
          }
          return x.millerRabin(t2);
        }
        function bnpMillerRabin(t2) {
          var n1 = this.subtract(BigInteger.ONE);
          var k = n1.getLowestSetBit();
          if (k <= 0) return false;
          var r = n1.shiftRight(k);
          t2 = t2 + 1 >> 1;
          if (t2 > lowprimes.length) t2 = lowprimes.length;
          var a = nbi();
          for (var i = 0; i < t2; ++i) {
            a.fromInt(lowprimes[Math.floor(Math.random() * lowprimes.length)]);
            var y = a.modPow(r, this);
            if (y.compareTo(BigInteger.ONE) != 0 && y.compareTo(n1) != 0) {
              var j = 1;
              while (j++ < k && y.compareTo(n1) != 0) {
                y = y.modPowInt(2, this);
                if (y.compareTo(BigInteger.ONE) == 0) return false;
              }
              if (y.compareTo(n1) != 0) return false;
            }
          }
          return true;
        }
        BigInteger.prototype.chunkSize = bnpChunkSize;
        BigInteger.prototype.toRadix = bnpToRadix;
        BigInteger.prototype.fromRadix = bnpFromRadix;
        BigInteger.prototype.fromNumber = bnpFromNumber;
        BigInteger.prototype.bitwiseTo = bnpBitwiseTo;
        BigInteger.prototype.changeBit = bnpChangeBit;
        BigInteger.prototype.addTo = bnpAddTo;
        BigInteger.prototype.dMultiply = bnpDMultiply;
        BigInteger.prototype.dAddOffset = bnpDAddOffset;
        BigInteger.prototype.multiplyLowerTo = bnpMultiplyLowerTo;
        BigInteger.prototype.multiplyUpperTo = bnpMultiplyUpperTo;
        BigInteger.prototype.modInt = bnpModInt;
        BigInteger.prototype.millerRabin = bnpMillerRabin;
        BigInteger.prototype.clone = bnClone;
        BigInteger.prototype.intValue = bnIntValue;
        BigInteger.prototype.byteValue = bnByteValue;
        BigInteger.prototype.shortValue = bnShortValue;
        BigInteger.prototype.signum = bnSigNum;
        BigInteger.prototype.toByteArray = bnToByteArray;
        BigInteger.prototype.equals = bnEquals;
        BigInteger.prototype.min = bnMin;
        BigInteger.prototype.max = bnMax;
        BigInteger.prototype.and = bnAnd;
        BigInteger.prototype.or = bnOr;
        BigInteger.prototype.xor = bnXor;
        BigInteger.prototype.andNot = bnAndNot;
        BigInteger.prototype.not = bnNot;
        BigInteger.prototype.shiftLeft = bnShiftLeft;
        BigInteger.prototype.shiftRight = bnShiftRight;
        BigInteger.prototype.getLowestSetBit = bnGetLowestSetBit;
        BigInteger.prototype.bitCount = bnBitCount;
        BigInteger.prototype.testBit = bnTestBit;
        BigInteger.prototype.setBit = bnSetBit;
        BigInteger.prototype.clearBit = bnClearBit;
        BigInteger.prototype.flipBit = bnFlipBit;
        BigInteger.prototype.add = bnAdd;
        BigInteger.prototype.subtract = bnSubtract;
        BigInteger.prototype.multiply = bnMultiply;
        BigInteger.prototype.divide = bnDivide;
        BigInteger.prototype.remainder = bnRemainder;
        BigInteger.prototype.divideAndRemainder = bnDivideAndRemainder;
        BigInteger.prototype.modPow = bnModPow;
        BigInteger.prototype.modInverse = bnModInverse;
        BigInteger.prototype.pow = bnPow;
        BigInteger.prototype.gcd = bnGCD;
        BigInteger.prototype.isProbablePrime = bnIsProbablePrime;
        BigInteger.prototype.square = bnSquare;
        BigInteger.prototype.Barrett = Barrett;
        var rng_state;
        var rng_pool;
        var rng_pptr;
        function rng_seed_int(x) {
          rng_pool[rng_pptr++] ^= x & 255;
          rng_pool[rng_pptr++] ^= x >> 8 & 255;
          rng_pool[rng_pptr++] ^= x >> 16 & 255;
          rng_pool[rng_pptr++] ^= x >> 24 & 255;
          if (rng_pptr >= rng_psize) rng_pptr -= rng_psize;
        }
        function rng_seed_time() {
          rng_seed_int((/* @__PURE__ */ new Date()).getTime());
        }
        if (rng_pool == null) {
          rng_pool = new Array();
          rng_pptr = 0;
          var t;
          if (typeof window !== "undefined" && window.crypto) {
            if (window.crypto.getRandomValues) {
              var ua = new Uint8Array(32);
              window.crypto.getRandomValues(ua);
              for (t = 0; t < 32; ++t)
                rng_pool[rng_pptr++] = ua[t];
            } else if (navigator.appName == "Netscape" && navigator.appVersion < "5") {
              var z = window.crypto.random(32);
              for (t = 0; t < z.length; ++t)
                rng_pool[rng_pptr++] = z.charCodeAt(t) & 255;
            }
          }
          while (rng_pptr < rng_psize) {
            t = Math.floor(65536 * Math.random());
            rng_pool[rng_pptr++] = t >>> 8;
            rng_pool[rng_pptr++] = t & 255;
          }
          rng_pptr = 0;
          rng_seed_time();
        }
        function rng_get_byte() {
          if (rng_state == null) {
            rng_seed_time();
            rng_state = prng_newstate();
            rng_state.init(rng_pool);
            for (rng_pptr = 0; rng_pptr < rng_pool.length; ++rng_pptr)
              rng_pool[rng_pptr] = 0;
            rng_pptr = 0;
          }
          return rng_state.next();
        }
        function rng_get_bytes(ba) {
          var i;
          for (i = 0; i < ba.length; ++i) ba[i] = rng_get_byte();
        }
        function SecureRandom() {
        }
        SecureRandom.prototype.nextBytes = rng_get_bytes;
        function Arcfour() {
          this.i = 0;
          this.j = 0;
          this.S = new Array();
        }
        function ARC4init(key) {
          var i, j, t2;
          for (i = 0; i < 256; ++i)
            this.S[i] = i;
          j = 0;
          for (i = 0; i < 256; ++i) {
            j = j + this.S[i] + key[i % key.length] & 255;
            t2 = this.S[i];
            this.S[i] = this.S[j];
            this.S[j] = t2;
          }
          this.i = 0;
          this.j = 0;
        }
        function ARC4next() {
          var t2;
          this.i = this.i + 1 & 255;
          this.j = this.j + this.S[this.i] & 255;
          t2 = this.S[this.i];
          this.S[this.i] = this.S[this.j];
          this.S[this.j] = t2;
          return this.S[t2 + this.S[this.i] & 255];
        }
        Arcfour.prototype.init = ARC4init;
        Arcfour.prototype.next = ARC4next;
        function prng_newstate() {
          return new Arcfour();
        }
        var rng_psize = 256;
        if (typeof exports !== "undefined") {
          exports = module.exports = {
            default: BigInteger,
            BigInteger,
            SecureRandom
          };
        } else {
          this.jsbn = {
            BigInteger,
            SecureRandom
          };
        }
      }).call(exports);
    }
  });

  // node_modules/sm-crypto/src/sm2/asn1.js
  var require_asn1 = __commonJS({
    "node_modules/sm-crypto/src/sm2/asn1.js"(exports, module) {
      var { BigInteger } = require_jsbn();
      function bigintToValue(bigint) {
        let h = bigint.toString(16);
        if (h[0] !== "-") {
          if (h.length % 2 === 1) h = "0" + h;
          else if (!h.match(/^[0-7]/)) h = "00" + h;
        } else {
          h = h.substr(1);
          let len = h.length;
          if (len % 2 === 1) len += 1;
          else if (!h.match(/^[0-7]/)) len += 2;
          let mask = "";
          for (let i = 0; i < len; i++) mask += "f";
          mask = new BigInteger(mask, 16);
          h = mask.xor(bigint).add(BigInteger.ONE);
          h = h.toString(16).replace(/^-/, "");
        }
        return h;
      }
      var ASN1Object = class {
        constructor() {
          this.tlv = null;
          this.t = "00";
          this.l = "00";
          this.v = "";
        }
        /**
         * 获取 der 编码比特流16进制串
         */
        getEncodedHex() {
          if (!this.tlv) {
            this.v = this.getValue();
            this.l = this.getLength();
            this.tlv = this.t + this.l + this.v;
          }
          return this.tlv;
        }
        getLength() {
          const n = this.v.length / 2;
          let nHex = n.toString(16);
          if (nHex.length % 2 === 1) nHex = "0" + nHex;
          if (n < 128) {
            return nHex;
          } else {
            const head = 128 + nHex.length / 2;
            return head.toString(16) + nHex;
          }
        }
        getValue() {
          return "";
        }
      };
      var DERInteger = class extends ASN1Object {
        constructor(bigint) {
          super();
          this.t = "02";
          if (bigint) this.v = bigintToValue(bigint);
        }
        getValue() {
          return this.v;
        }
      };
      var DERSequence = class extends ASN1Object {
        constructor(asn1Array) {
          super();
          this.t = "30";
          this.asn1Array = asn1Array;
        }
        getValue() {
          this.v = this.asn1Array.map((asn1Object) => asn1Object.getEncodedHex()).join("");
          return this.v;
        }
      };
      function getLenOfL(str2, start) {
        if (+str2[start + 2] < 8) return 1;
        return +str2.substr(start + 2, 2) & 127 + 1;
      }
      function getL(str2, start) {
        const len = getLenOfL(str2, start);
        const l = str2.substr(start + 2, len * 2);
        if (!l) return -1;
        const bigint = +l[0] < 8 ? new BigInteger(l, 16) : new BigInteger(l.substr(2), 16);
        return bigint.intValue();
      }
      function getStartOfV(str2, start) {
        const len = getLenOfL(str2, start);
        return start + (len + 1) * 2;
      }
      module.exports = {
        /**
         * ASN.1 der 编码，针对 sm2 签名
         */
        encodeDer(r, s) {
          const derR = new DERInteger(r);
          const derS = new DERInteger(s);
          const derSeq = new DERSequence([derR, derS]);
          return derSeq.getEncodedHex();
        },
        /**
         * 解析 ASN.1 der，针对 sm2 验签
         */
        decodeDer(input) {
          const start = getStartOfV(input, 0);
          const vIndexR = getStartOfV(input, start);
          const lR = getL(input, start);
          const vR = input.substr(vIndexR, lR * 2);
          const nextStart = vIndexR + vR.length;
          const vIndexS = getStartOfV(input, nextStart);
          const lS = getL(input, nextStart);
          const vS = input.substr(vIndexS, lS * 2);
          const r = new BigInteger(vR, 16);
          const s = new BigInteger(vS, 16);
          return { r, s };
        }
      };
    }
  });

  // node_modules/sm-crypto/src/sm2/ec.js
  var require_ec = __commonJS({
    "node_modules/sm-crypto/src/sm2/ec.js"(exports, module) {
      var { BigInteger } = require_jsbn();
      var TWO = new BigInteger("2");
      var THREE = new BigInteger("3");
      var ECFieldElementFp = class _ECFieldElementFp {
        constructor(q, x) {
          this.x = x;
          this.q = q;
        }
        /**
         * 判断相等
         */
        equals(other) {
          if (other === this) return true;
          return this.q.equals(other.q) && this.x.equals(other.x);
        }
        /**
         * 返回具体数值
         */
        toBigInteger() {
          return this.x;
        }
        /**
         * 取反
         */
        negate() {
          return new _ECFieldElementFp(this.q, this.x.negate().mod(this.q));
        }
        /**
         * 相加
         */
        add(b) {
          return new _ECFieldElementFp(this.q, this.x.add(b.toBigInteger()).mod(this.q));
        }
        /**
         * 相减
         */
        subtract(b) {
          return new _ECFieldElementFp(this.q, this.x.subtract(b.toBigInteger()).mod(this.q));
        }
        /**
         * 相乘
         */
        multiply(b) {
          return new _ECFieldElementFp(this.q, this.x.multiply(b.toBigInteger()).mod(this.q));
        }
        /**
         * 相除
         */
        divide(b) {
          return new _ECFieldElementFp(this.q, this.x.multiply(b.toBigInteger().modInverse(this.q)).mod(this.q));
        }
        /**
         * 平方
         */
        square() {
          return new _ECFieldElementFp(this.q, this.x.square().mod(this.q));
        }
      };
      var ECPointFp = class _ECPointFp {
        constructor(curve, x, y, z) {
          this.curve = curve;
          this.x = x;
          this.y = y;
          this.z = z == null ? BigInteger.ONE : z;
          this.zinv = null;
        }
        getX() {
          if (this.zinv === null) this.zinv = this.z.modInverse(this.curve.q);
          return this.curve.fromBigInteger(this.x.toBigInteger().multiply(this.zinv).mod(this.curve.q));
        }
        getY() {
          if (this.zinv === null) this.zinv = this.z.modInverse(this.curve.q);
          return this.curve.fromBigInteger(this.y.toBigInteger().multiply(this.zinv).mod(this.curve.q));
        }
        /**
         * 判断相等
         */
        equals(other) {
          if (other === this) return true;
          if (this.isInfinity()) return other.isInfinity();
          if (other.isInfinity()) return this.isInfinity();
          const u = other.y.toBigInteger().multiply(this.z).subtract(this.y.toBigInteger().multiply(other.z)).mod(this.curve.q);
          if (!u.equals(BigInteger.ZERO)) return false;
          const v = other.x.toBigInteger().multiply(this.z).subtract(this.x.toBigInteger().multiply(other.z)).mod(this.curve.q);
          return v.equals(BigInteger.ZERO);
        }
        /**
         * 是否是无穷远点
         */
        isInfinity() {
          if (this.x === null && this.y === null) return true;
          return this.z.equals(BigInteger.ZERO) && !this.y.toBigInteger().equals(BigInteger.ZERO);
        }
        /**
         * 取反，x 轴对称点
         */
        negate() {
          return new _ECPointFp(this.curve, this.x, this.y.negate(), this.z);
        }
        /**
         * 相加
         *
         * 标准射影坐标系：
         *
         * λ1 = x1 * z2
         * λ2 = x2 * z1
         * λ3 = λ1 − λ2
         * λ4 = y1 * z2
         * λ5 = y2 * z1
         * λ6 = λ4 − λ5
         * λ7 = λ1 + λ2
         * λ8 = z1 * z2
         * λ9 = λ3^2
         * λ10 = λ3 * λ9
         * λ11 = λ8 * λ6^2 − λ7 * λ9
         * x3 = λ3 * λ11
         * y3 = λ6 * (λ9 * λ1 − λ11) − λ4 * λ10
         * z3 = λ10 * λ8
         */
        add(b) {
          if (this.isInfinity()) return b;
          if (b.isInfinity()) return this;
          const x1 = this.x.toBigInteger();
          const y1 = this.y.toBigInteger();
          const z1 = this.z;
          const x2 = b.x.toBigInteger();
          const y2 = b.y.toBigInteger();
          const z2 = b.z;
          const q = this.curve.q;
          const w1 = x1.multiply(z2).mod(q);
          const w2 = x2.multiply(z1).mod(q);
          const w3 = w1.subtract(w2);
          const w4 = y1.multiply(z2).mod(q);
          const w5 = y2.multiply(z1).mod(q);
          const w6 = w4.subtract(w5);
          if (BigInteger.ZERO.equals(w3)) {
            if (BigInteger.ZERO.equals(w6)) {
              return this.twice();
            }
            return this.curve.infinity;
          }
          const w7 = w1.add(w2);
          const w8 = z1.multiply(z2).mod(q);
          const w9 = w3.square().mod(q);
          const w10 = w3.multiply(w9).mod(q);
          const w11 = w8.multiply(w6.square()).subtract(w7.multiply(w9)).mod(q);
          const x3 = w3.multiply(w11).mod(q);
          const y3 = w6.multiply(w9.multiply(w1).subtract(w11)).subtract(w4.multiply(w10)).mod(q);
          const z3 = w10.multiply(w8).mod(q);
          return new _ECPointFp(this.curve, this.curve.fromBigInteger(x3), this.curve.fromBigInteger(y3), z3);
        }
        /**
         * 自加
         *
         * 标准射影坐标系：
         *
         * λ1 = 3 * x1^2 + a * z1^2
         * λ2 = 2 * y1 * z1
         * λ3 = y1^2
         * λ4 = λ3 * x1 * z1
         * λ5 = λ2^2
         * λ6 = λ1^2 − 8 * λ4
         * x3 = λ2 * λ6
         * y3 = λ1 * (4 * λ4 − λ6) − 2 * λ5 * λ3
         * z3 = λ2 * λ5
         */
        twice() {
          if (this.isInfinity()) return this;
          if (!this.y.toBigInteger().signum()) return this.curve.infinity;
          const x1 = this.x.toBigInteger();
          const y1 = this.y.toBigInteger();
          const z1 = this.z;
          const q = this.curve.q;
          const a = this.curve.a.toBigInteger();
          const w1 = x1.square().multiply(THREE).add(a.multiply(z1.square())).mod(q);
          const w2 = y1.shiftLeft(1).multiply(z1).mod(q);
          const w3 = y1.square().mod(q);
          const w4 = w3.multiply(x1).multiply(z1).mod(q);
          const w5 = w2.square().mod(q);
          const w6 = w1.square().subtract(w4.shiftLeft(3)).mod(q);
          const x3 = w2.multiply(w6).mod(q);
          const y3 = w1.multiply(w4.shiftLeft(2).subtract(w6)).subtract(w5.shiftLeft(1).multiply(w3)).mod(q);
          const z3 = w2.multiply(w5).mod(q);
          return new _ECPointFp(this.curve, this.curve.fromBigInteger(x3), this.curve.fromBigInteger(y3), z3);
        }
        /**
         * 倍点计算
         */
        multiply(k) {
          if (this.isInfinity()) return this;
          if (!k.signum()) return this.curve.infinity;
          const k3 = k.multiply(THREE);
          const neg = this.negate();
          let Q = this;
          for (let i = k3.bitLength() - 2; i > 0; i--) {
            Q = Q.twice();
            const k3Bit = k3.testBit(i);
            const kBit = k.testBit(i);
            if (k3Bit !== kBit) {
              Q = Q.add(k3Bit ? this : neg);
            }
          }
          return Q;
        }
      };
      var ECCurveFp = class {
        constructor(q, a, b) {
          this.q = q;
          this.a = this.fromBigInteger(a);
          this.b = this.fromBigInteger(b);
          this.infinity = new ECPointFp(this, null, null);
        }
        /**
         * 判断两个椭圆曲线是否相等
         */
        equals(other) {
          if (other === this) return true;
          return this.q.equals(other.q) && this.a.equals(other.a) && this.b.equals(other.b);
        }
        /**
         * 生成椭圆曲线域元素
         */
        fromBigInteger(x) {
          return new ECFieldElementFp(this.q, x);
        }
        /**
         * 解析 16 进制串为椭圆曲线点
         */
        decodePointHex(s) {
          switch (parseInt(s.substr(0, 2), 16)) {
            // 第一个字节
            case 0:
              return this.infinity;
            case 2:
            case 3:
              const x = this.fromBigInteger(new BigInteger(s.substr(2), 16));
              let y = this.fromBigInteger(x.multiply(x.square()).add(
                x.multiply(this.a)
              ).add(this.b).toBigInteger().modPow(
                this.q.divide(new BigInteger("4")).add(BigInteger.ONE),
                this.q
              ));
              if (!y.toBigInteger().mod(TWO).equals(new BigInteger(s.substr(0, 2), 16).subtract(TWO))) {
                y = y.negate();
              }
              return new ECPointFp(this, x, y);
            case 4:
            case 6:
            case 7:
              const len = (s.length - 2) / 2;
              const xHex = s.substr(2, len);
              const yHex = s.substr(len + 2, len);
              return new ECPointFp(this, this.fromBigInteger(new BigInteger(xHex, 16)), this.fromBigInteger(new BigInteger(yHex, 16)));
            default:
              return null;
          }
        }
      };
      module.exports = {
        ECPointFp,
        ECCurveFp
      };
    }
  });

  // node_modules/sm-crypto/src/sm2/utils.js
  var require_utils = __commonJS({
    "node_modules/sm-crypto/src/sm2/utils.js"(exports, module) {
      var { BigInteger, SecureRandom } = require_jsbn();
      var { ECCurveFp } = require_ec();
      var rng = new SecureRandom();
      var { curve, G, n } = generateEcparam();
      function getGlobalCurve() {
        return curve;
      }
      function generateEcparam() {
        const p = new BigInteger("FFFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF00000000FFFFFFFFFFFFFFFF", 16);
        const a = new BigInteger("FFFFFFFEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF00000000FFFFFFFFFFFFFFFC", 16);
        const b = new BigInteger("28E9FA9E9D9F5E344D5A9E4BCF6509A7F39789F515AB8F92DDBCBD414D940E93", 16);
        const curve2 = new ECCurveFp(p, a, b);
        const gxHex = "32C4AE2C1F1981195F9904466A39C9948FE30BBFF2660BE1715A4589334C74C7";
        const gyHex = "BC3736A2F4F6779C59BDCEE36B692153D0A9877CC62A474002DF32E52139F0A0";
        const G2 = curve2.decodePointHex("04" + gxHex + gyHex);
        const n2 = new BigInteger("FFFFFFFEFFFFFFFFFFFFFFFFFFFFFFFF7203DF6B21C6052B53BBF40939D54123", 16);
        return { curve: curve2, G: G2, n: n2 };
      }
      function generateKeyPairHex(a, b, c) {
        const random = a ? new BigInteger(a, b, c) : new BigInteger(n.bitLength(), rng);
        const d = random.mod(n.subtract(BigInteger.ONE)).add(BigInteger.ONE);
        const privateKey = leftPad(d.toString(16), 64);
        const P = G.multiply(d);
        const Px = leftPad(P.getX().toBigInteger().toString(16), 64);
        const Py = leftPad(P.getY().toBigInteger().toString(16), 64);
        const publicKey = "04" + Px + Py;
        return { privateKey, publicKey };
      }
      function compressPublicKeyHex(s) {
        if (s.length !== 130) throw new Error("Invalid public key to compress");
        const len = (s.length - 2) / 2;
        const xHex = s.substr(2, len);
        const y = new BigInteger(s.substr(len + 2, len), 16);
        let prefix = "03";
        if (y.mod(new BigInteger("2")).equals(BigInteger.ZERO)) prefix = "02";
        return prefix + xHex;
      }
      function utf8ToHex(input) {
        input = unescape(encodeURIComponent(input));
        const length = input.length;
        const words = [];
        for (let i = 0; i < length; i++) {
          words[i >>> 2] |= (input.charCodeAt(i) & 255) << 24 - i % 4 * 8;
        }
        const hexChars = [];
        for (let i = 0; i < length; i++) {
          const bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
          hexChars.push((bite >>> 4).toString(16));
          hexChars.push((bite & 15).toString(16));
        }
        return hexChars.join("");
      }
      function leftPad(input, num) {
        if (input.length >= num) return input;
        return new Array(num - input.length + 1).join("0") + input;
      }
      function arrayToHex(arr2) {
        return arr2.map((item) => {
          item = item.toString(16);
          return item.length === 1 ? "0" + item : item;
        }).join("");
      }
      function arrayToUtf8(arr2) {
        const words = [];
        let j = 0;
        for (let i = 0; i < arr2.length * 2; i += 2) {
          words[i >>> 3] |= parseInt(arr2[j], 10) << 24 - i % 8 * 4;
          j++;
        }
        try {
          const latin1Chars = [];
          for (let i = 0; i < arr2.length; i++) {
            const bite = words[i >>> 2] >>> 24 - i % 4 * 8 & 255;
            latin1Chars.push(String.fromCharCode(bite));
          }
          return decodeURIComponent(escape(latin1Chars.join("")));
        } catch (e) {
          throw new Error("Malformed UTF-8 data");
        }
      }
      function hexToArray(hexStr) {
        const words = [];
        let hexStrLength = hexStr.length;
        if (hexStrLength % 2 !== 0) {
          hexStr = leftPad(hexStr, hexStrLength + 1);
        }
        hexStrLength = hexStr.length;
        for (let i = 0; i < hexStrLength; i += 2) {
          words.push(parseInt(hexStr.substr(i, 2), 16));
        }
        return words;
      }
      function verifyPublicKey(publicKey) {
        const point = curve.decodePointHex(publicKey);
        if (!point) return false;
        const x = point.getX();
        const y = point.getY();
        return y.square().equals(x.multiply(x.square()).add(x.multiply(curve.a)).add(curve.b));
      }
      function comparePublicKeyHex(publicKey1, publicKey2) {
        const point1 = curve.decodePointHex(publicKey1);
        if (!point1) return false;
        const point2 = curve.decodePointHex(publicKey2);
        if (!point2) return false;
        return point1.equals(point2);
      }
      module.exports = {
        getGlobalCurve,
        generateEcparam,
        generateKeyPairHex,
        compressPublicKeyHex,
        utf8ToHex,
        leftPad,
        arrayToHex,
        arrayToUtf8,
        hexToArray,
        verifyPublicKey,
        comparePublicKeyHex
      };
    }
  });

  // node_modules/sm-crypto/src/sm2/sm3.js
  var require_sm3 = __commonJS({
    "node_modules/sm-crypto/src/sm2/sm3.js"(exports, module) {
      var W = new Uint32Array(68);
      var M = new Uint32Array(64);
      function rotl(x, n) {
        const s = n & 31;
        return x << s | x >>> 32 - s;
      }
      function xor(x, y) {
        const result = [];
        for (let i = x.length - 1; i >= 0; i--) result[i] = (x[i] ^ y[i]) & 255;
        return result;
      }
      function P0(X) {
        return X ^ rotl(X, 9) ^ rotl(X, 17);
      }
      function P1(X) {
        return X ^ rotl(X, 15) ^ rotl(X, 23);
      }
      function sm32(array) {
        let len = array.length * 8;
        let k = len % 512;
        k = k >= 448 ? 512 - k % 448 - 1 : 448 - k - 1;
        const kArr = new Array((k - 7) / 8);
        const lenArr = new Array(8);
        for (let i = 0, len2 = kArr.length; i < len2; i++) kArr[i] = 0;
        for (let i = 0, len2 = lenArr.length; i < len2; i++) lenArr[i] = 0;
        len = len.toString(2);
        for (let i = 7; i >= 0; i--) {
          if (len.length > 8) {
            const start = len.length - 8;
            lenArr[i] = parseInt(len.substr(start), 2);
            len = len.substr(0, start);
          } else if (len.length > 0) {
            lenArr[i] = parseInt(len, 2);
            len = "";
          }
        }
        const m = new Uint8Array([...array, 128, ...kArr, ...lenArr]);
        const dataView = new DataView(m.buffer, 0);
        const n = m.length / 64;
        const V = new Uint32Array([1937774191, 1226093241, 388252375, 3666478592, 2842636476, 372324522, 3817729613, 2969243214]);
        for (let i = 0; i < n; i++) {
          W.fill(0);
          M.fill(0);
          const start = 16 * i;
          for (let j = 0; j < 16; j++) {
            W[j] = dataView.getUint32((start + j) * 4, false);
          }
          for (let j = 16; j < 68; j++) {
            W[j] = P1(W[j - 16] ^ W[j - 9] ^ rotl(W[j - 3], 15)) ^ rotl(W[j - 13], 7) ^ W[j - 6];
          }
          for (let j = 0; j < 64; j++) {
            M[j] = W[j] ^ W[j + 4];
          }
          const T1 = 2043430169;
          const T2 = 2055708042;
          let A = V[0];
          let B = V[1];
          let C = V[2];
          let D = V[3];
          let E = V[4];
          let F = V[5];
          let G = V[6];
          let H = V[7];
          let SS1;
          let SS2;
          let TT1;
          let TT2;
          let T;
          for (let j = 0; j < 64; j++) {
            T = j >= 0 && j <= 15 ? T1 : T2;
            SS1 = rotl(rotl(A, 12) + E + rotl(T, j), 7);
            SS2 = SS1 ^ rotl(A, 12);
            TT1 = (j >= 0 && j <= 15 ? A ^ B ^ C : A & B | A & C | B & C) + D + SS2 + M[j];
            TT2 = (j >= 0 && j <= 15 ? E ^ F ^ G : E & F | ~E & G) + H + SS1 + W[j];
            D = C;
            C = rotl(B, 9);
            B = A;
            A = TT1;
            H = G;
            G = rotl(F, 19);
            F = E;
            E = P0(TT2);
          }
          V[0] ^= A;
          V[1] ^= B;
          V[2] ^= C;
          V[3] ^= D;
          V[4] ^= E;
          V[5] ^= F;
          V[6] ^= G;
          V[7] ^= H;
        }
        const result = [];
        for (let i = 0, len2 = V.length; i < len2; i++) {
          const word = V[i];
          result.push((word & 4278190080) >>> 24, (word & 16711680) >>> 16, (word & 65280) >>> 8, word & 255);
        }
        return result;
      }
      var blockLen = 64;
      var iPad = new Uint8Array(blockLen);
      var oPad = new Uint8Array(blockLen);
      for (let i = 0; i < blockLen; i++) {
        iPad[i] = 54;
        oPad[i] = 92;
      }
      function hmac(input, key) {
        if (key.length > blockLen) key = sm32(key);
        while (key.length < blockLen) key.push(0);
        const iPadKey = xor(key, iPad);
        const oPadKey = xor(key, oPad);
        const hash = sm32([...iPadKey, ...input]);
        return sm32([...oPadKey, ...hash]);
      }
      module.exports = {
        sm3: sm32,
        hmac
      };
    }
  });

  // node_modules/sm-crypto/src/sm2/index.js
  var require_sm2 = __commonJS({
    "node_modules/sm-crypto/src/sm2/index.js"(exports, module) {
      var { BigInteger } = require_jsbn();
      var { encodeDer, decodeDer } = require_asn1();
      var _ = require_utils();
      var sm32 = require_sm3().sm3;
      var { G, curve, n } = _.generateEcparam();
      var C1C2C3 = 0;
      function doEncrypt(msg, publicKey, cipherMode = 1) {
        msg = typeof msg === "string" ? _.hexToArray(_.utf8ToHex(msg)) : Array.prototype.slice.call(msg);
        publicKey = _.getGlobalCurve().decodePointHex(publicKey);
        const keypair = _.generateKeyPairHex();
        const k = new BigInteger(keypair.privateKey, 16);
        let c1 = keypair.publicKey;
        if (c1.length > 128) c1 = c1.substr(c1.length - 128);
        const p = publicKey.multiply(k);
        const x2 = _.hexToArray(_.leftPad(p.getX().toBigInteger().toRadix(16), 64));
        const y2 = _.hexToArray(_.leftPad(p.getY().toBigInteger().toRadix(16), 64));
        const c3 = _.arrayToHex(sm32([].concat(x2, msg, y2)));
        let ct = 1;
        let offset = 0;
        let t = [];
        const z = [].concat(x2, y2);
        const nextT = () => {
          t = sm32([...z, ct >> 24 & 255, ct >> 16 & 255, ct >> 8 & 255, ct & 255]);
          ct++;
          offset = 0;
        };
        nextT();
        for (let i = 0, len = msg.length; i < len; i++) {
          if (offset === t.length) nextT();
          msg[i] ^= t[offset++] & 255;
        }
        const c2 = _.arrayToHex(msg);
        return cipherMode === C1C2C3 ? c1 + c2 + c3 : c1 + c3 + c2;
      }
      function doDecrypt(encryptData, privateKey, cipherMode = 1, {
        output = "string"
      } = {}) {
        privateKey = new BigInteger(privateKey, 16);
        let c3 = encryptData.substr(128, 64);
        let c2 = encryptData.substr(128 + 64);
        if (cipherMode === C1C2C3) {
          c3 = encryptData.substr(encryptData.length - 64);
          c2 = encryptData.substr(128, encryptData.length - 128 - 64);
        }
        const msg = _.hexToArray(c2);
        const c1 = _.getGlobalCurve().decodePointHex("04" + encryptData.substr(0, 128));
        if (!c1 || !_.verifyPublicKey("04" + encryptData.substr(0, 128))) {
          return output === "array" ? [] : "";
        }
        const p = c1.multiply(privateKey);
        const x2 = _.hexToArray(_.leftPad(p.getX().toBigInteger().toRadix(16), 64));
        const y2 = _.hexToArray(_.leftPad(p.getY().toBigInteger().toRadix(16), 64));
        let ct = 1;
        let offset = 0;
        let t = [];
        const z = [].concat(x2, y2);
        const nextT = () => {
          t = sm32([...z, ct >> 24 & 255, ct >> 16 & 255, ct >> 8 & 255, ct & 255]);
          ct++;
          offset = 0;
        };
        nextT();
        for (let i = 0, len = msg.length; i < len; i++) {
          if (offset === t.length) nextT();
          msg[i] ^= t[offset++] & 255;
        }
        const checkC3 = _.arrayToHex(sm32([].concat(x2, msg, y2)));
        if (checkC3 === c3.toLowerCase()) {
          return output === "array" ? msg : _.arrayToUtf8(msg);
        } else {
          return output === "array" ? [] : "";
        }
      }
      function doSignature(msg, privateKey, {
        pointPool,
        der,
        hash = true,
        publicKey,
        userId
      } = {}) {
        let hashHex = typeof msg === "string" ? _.utf8ToHex(msg) : _.arrayToHex(msg);
        if (hash) {
          publicKey = publicKey || getPublicKeyFromPrivateKey(privateKey);
          hashHex = getHash(hashHex, publicKey, userId);
        }
        const dA = new BigInteger(privateKey, 16);
        const e = new BigInteger(hashHex, 16);
        let k = null;
        let r = null;
        let s = null;
        do {
          do {
            let point;
            if (pointPool && pointPool.length) {
              point = pointPool.pop();
            } else {
              point = getPoint();
            }
            k = point.k;
            r = e.add(point.x1).mod(n);
          } while (r.equals(BigInteger.ZERO) || r.add(k).equals(n));
          s = dA.add(BigInteger.ONE).modInverse(n).multiply(k.subtract(r.multiply(dA))).mod(n);
        } while (s.equals(BigInteger.ZERO));
        if (der) return encodeDer(r, s);
        return _.leftPad(r.toString(16), 64) + _.leftPad(s.toString(16), 64);
      }
      function doVerifySignature(msg, signHex, publicKey, { der, hash = true, userId } = {}) {
        let hashHex = typeof msg === "string" ? _.utf8ToHex(msg) : _.arrayToHex(msg);
        if (hash) {
          hashHex = getHash(hashHex, publicKey, userId);
        }
        let r;
        let s;
        if (der) {
          const decodeDerObj = decodeDer(signHex);
          r = decodeDerObj.r;
          s = decodeDerObj.s;
        } else {
          r = new BigInteger(signHex.substring(0, 64), 16);
          s = new BigInteger(signHex.substring(64), 16);
        }
        const nSubOne = n.subtract(BigInteger.ONE);
        if (r.compareTo(BigInteger.ONE) < 0 || r.compareTo(nSubOne) > 0) return false;
        if (s.compareTo(BigInteger.ONE) < 0 || s.compareTo(nSubOne) > 0) return false;
        const PA = curve.decodePointHex(publicKey);
        if (!PA || !_.verifyPublicKey(publicKey)) return false;
        const e = new BigInteger(hashHex, 16);
        const t = r.add(s).mod(n);
        if (t.equals(BigInteger.ZERO)) return false;
        const x1y1 = G.multiply(s).add(PA.multiply(t));
        const R = e.add(x1y1.getX().toBigInteger()).mod(n);
        return r.equals(R);
      }
      function getHash(hashHex, publicKey, userId = "1234567812345678") {
        userId = _.utf8ToHex(userId);
        const a = _.leftPad(G.curve.a.toBigInteger().toRadix(16), 64);
        const b = _.leftPad(G.curve.b.toBigInteger().toRadix(16), 64);
        const gx = _.leftPad(G.getX().toBigInteger().toRadix(16), 64);
        const gy = _.leftPad(G.getY().toBigInteger().toRadix(16), 64);
        let px;
        let py;
        if (publicKey.length === 128) {
          px = publicKey.substr(0, 64);
          py = publicKey.substr(64, 64);
        } else {
          const point = G.curve.decodePointHex(publicKey);
          px = _.leftPad(point.getX().toBigInteger().toRadix(16), 64);
          py = _.leftPad(point.getY().toBigInteger().toRadix(16), 64);
        }
        const data = _.hexToArray(userId + a + b + gx + gy + px + py);
        const entl = userId.length * 4;
        data.unshift(entl & 255);
        data.unshift(entl >> 8 & 255);
        const z = sm32(data);
        return _.arrayToHex(sm32(z.concat(_.hexToArray(hashHex))));
      }
      function getPublicKeyFromPrivateKey(privateKey) {
        const PA = G.multiply(new BigInteger(privateKey, 16));
        const x = _.leftPad(PA.getX().toBigInteger().toString(16), 64);
        const y = _.leftPad(PA.getY().toBigInteger().toString(16), 64);
        return "04" + x + y;
      }
      function getPoint() {
        const keypair = _.generateKeyPairHex();
        const PA = curve.decodePointHex(keypair.publicKey);
        keypair.k = new BigInteger(keypair.privateKey, 16);
        keypair.x1 = PA.getX().toBigInteger();
        return keypair;
      }
      module.exports = {
        generateKeyPairHex: _.generateKeyPairHex,
        compressPublicKeyHex: _.compressPublicKeyHex,
        comparePublicKeyHex: _.comparePublicKeyHex,
        doEncrypt,
        doDecrypt,
        doSignature,
        doVerifySignature,
        getPublicKeyFromPrivateKey,
        getPoint,
        verifyPublicKey: _.verifyPublicKey
      };
    }
  });

  // node_modules/sm-crypto/src/sm3/index.js
  var require_sm32 = __commonJS({
    "node_modules/sm-crypto/src/sm3/index.js"(exports, module) {
      var { sm3: sm32, hmac } = require_sm3();
      function leftPad(input, num) {
        if (input.length >= num) return input;
        return new Array(num - input.length + 1).join("0") + input;
      }
      function ArrayToHex(arr2) {
        return arr2.map((item) => {
          item = item.toString(16);
          return item.length === 1 ? "0" + item : item;
        }).join("");
      }
      function hexToArray(hexStr) {
        const words = [];
        let hexStrLength = hexStr.length;
        if (hexStrLength % 2 !== 0) {
          hexStr = leftPad(hexStr, hexStrLength + 1);
        }
        hexStrLength = hexStr.length;
        for (let i = 0; i < hexStrLength; i += 2) {
          words.push(parseInt(hexStr.substr(i, 2), 16));
        }
        return words;
      }
      function utf8ToArray(str2) {
        const arr2 = [];
        for (let i = 0, len = str2.length; i < len; i++) {
          const point = str2.codePointAt(i);
          if (point <= 127) {
            arr2.push(point);
          } else if (point <= 2047) {
            arr2.push(192 | point >>> 6);
            arr2.push(128 | point & 63);
          } else if (point <= 55295 || point >= 57344 && point <= 65535) {
            arr2.push(224 | point >>> 12);
            arr2.push(128 | point >>> 6 & 63);
            arr2.push(128 | point & 63);
          } else if (point >= 65536 && point <= 1114111) {
            i++;
            arr2.push(240 | point >>> 18 & 28);
            arr2.push(128 | point >>> 12 & 63);
            arr2.push(128 | point >>> 6 & 63);
            arr2.push(128 | point & 63);
          } else {
            arr2.push(point);
            throw new Error("input is not supported");
          }
        }
        return arr2;
      }
      module.exports = function(input, options) {
        input = typeof input === "string" ? utf8ToArray(input) : Array.prototype.slice.call(input);
        if (options) {
          const mode = options.mode || "hmac";
          if (mode !== "hmac") throw new Error("invalid mode");
          let key = options.key;
          if (!key) throw new Error("invalid key");
          key = typeof key === "string" ? hexToArray(key) : Array.prototype.slice.call(key);
          return ArrayToHex(hmac(input, key));
        }
        return ArrayToHex(sm32(input));
      };
    }
  });

  // node_modules/sm-crypto/src/sm4/index.js
  var require_sm4 = __commonJS({
    "node_modules/sm-crypto/src/sm4/index.js"(exports, module) {
      var DECRYPT = 0;
      var ROUND = 32;
      var BLOCK = 16;
      var Sbox = [
        214,
        144,
        233,
        254,
        204,
        225,
        61,
        183,
        22,
        182,
        20,
        194,
        40,
        251,
        44,
        5,
        43,
        103,
        154,
        118,
        42,
        190,
        4,
        195,
        170,
        68,
        19,
        38,
        73,
        134,
        6,
        153,
        156,
        66,
        80,
        244,
        145,
        239,
        152,
        122,
        51,
        84,
        11,
        67,
        237,
        207,
        172,
        98,
        228,
        179,
        28,
        169,
        201,
        8,
        232,
        149,
        128,
        223,
        148,
        250,
        117,
        143,
        63,
        166,
        71,
        7,
        167,
        252,
        243,
        115,
        23,
        186,
        131,
        89,
        60,
        25,
        230,
        133,
        79,
        168,
        104,
        107,
        129,
        178,
        113,
        100,
        218,
        139,
        248,
        235,
        15,
        75,
        112,
        86,
        157,
        53,
        30,
        36,
        14,
        94,
        99,
        88,
        209,
        162,
        37,
        34,
        124,
        59,
        1,
        33,
        120,
        135,
        212,
        0,
        70,
        87,
        159,
        211,
        39,
        82,
        76,
        54,
        2,
        231,
        160,
        196,
        200,
        158,
        234,
        191,
        138,
        210,
        64,
        199,
        56,
        181,
        163,
        247,
        242,
        206,
        249,
        97,
        21,
        161,
        224,
        174,
        93,
        164,
        155,
        52,
        26,
        85,
        173,
        147,
        50,
        48,
        245,
        140,
        177,
        227,
        29,
        246,
        226,
        46,
        130,
        102,
        202,
        96,
        192,
        41,
        35,
        171,
        13,
        83,
        78,
        111,
        213,
        219,
        55,
        69,
        222,
        253,
        142,
        47,
        3,
        255,
        106,
        114,
        109,
        108,
        91,
        81,
        141,
        27,
        175,
        146,
        187,
        221,
        188,
        127,
        17,
        217,
        92,
        65,
        31,
        16,
        90,
        216,
        10,
        193,
        49,
        136,
        165,
        205,
        123,
        189,
        45,
        116,
        208,
        18,
        184,
        229,
        180,
        176,
        137,
        105,
        151,
        74,
        12,
        150,
        119,
        126,
        101,
        185,
        241,
        9,
        197,
        110,
        198,
        132,
        24,
        240,
        125,
        236,
        58,
        220,
        77,
        32,
        121,
        238,
        95,
        62,
        215,
        203,
        57,
        72
      ];
      var CK = [
        462357,
        472066609,
        943670861,
        1415275113,
        1886879365,
        2358483617,
        2830087869,
        3301692121,
        3773296373,
        4228057617,
        404694573,
        876298825,
        1347903077,
        1819507329,
        2291111581,
        2762715833,
        3234320085,
        3705924337,
        4177462797,
        337322537,
        808926789,
        1280531041,
        1752135293,
        2223739545,
        2695343797,
        3166948049,
        3638552301,
        4110090761,
        269950501,
        741554753,
        1213159005,
        1684763257
      ];
      function hexToArray(str2) {
        const arr2 = [];
        for (let i = 0, len = str2.length; i < len; i += 2) {
          arr2.push(parseInt(str2.substr(i, 2), 16));
        }
        return arr2;
      }
      function ArrayToHex(arr2) {
        return arr2.map((item) => {
          item = item.toString(16);
          return item.length === 1 ? "0" + item : item;
        }).join("");
      }
      function utf8ToArray(str2) {
        const arr2 = [];
        for (let i = 0, len = str2.length; i < len; i++) {
          const point = str2.codePointAt(i);
          if (point <= 127) {
            arr2.push(point);
          } else if (point <= 2047) {
            arr2.push(192 | point >>> 6);
            arr2.push(128 | point & 63);
          } else if (point <= 55295 || point >= 57344 && point <= 65535) {
            arr2.push(224 | point >>> 12);
            arr2.push(128 | point >>> 6 & 63);
            arr2.push(128 | point & 63);
          } else if (point >= 65536 && point <= 1114111) {
            i++;
            arr2.push(240 | point >>> 18 & 28);
            arr2.push(128 | point >>> 12 & 63);
            arr2.push(128 | point >>> 6 & 63);
            arr2.push(128 | point & 63);
          } else {
            arr2.push(point);
            throw new Error("input is not supported");
          }
        }
        return arr2;
      }
      function arrayToUtf8(arr2) {
        const str2 = [];
        for (let i = 0, len = arr2.length; i < len; i++) {
          if (arr2[i] >= 240 && arr2[i] <= 247) {
            str2.push(String.fromCodePoint(((arr2[i] & 7) << 18) + ((arr2[i + 1] & 63) << 12) + ((arr2[i + 2] & 63) << 6) + (arr2[i + 3] & 63)));
            i += 3;
          } else if (arr2[i] >= 224 && arr2[i] <= 239) {
            str2.push(String.fromCodePoint(((arr2[i] & 15) << 12) + ((arr2[i + 1] & 63) << 6) + (arr2[i + 2] & 63)));
            i += 2;
          } else if (arr2[i] >= 192 && arr2[i] <= 223) {
            str2.push(String.fromCodePoint(((arr2[i] & 31) << 6) + (arr2[i + 1] & 63)));
            i++;
          } else {
            str2.push(String.fromCodePoint(arr2[i]));
          }
        }
        return str2.join("");
      }
      function rotl(x, n) {
        const s = n & 31;
        return x << s | x >>> 32 - s;
      }
      function byteSub(a) {
        return (Sbox[a >>> 24 & 255] & 255) << 24 | (Sbox[a >>> 16 & 255] & 255) << 16 | (Sbox[a >>> 8 & 255] & 255) << 8 | Sbox[a & 255] & 255;
      }
      function l1(b) {
        return b ^ rotl(b, 2) ^ rotl(b, 10) ^ rotl(b, 18) ^ rotl(b, 24);
      }
      function l2(b) {
        return b ^ rotl(b, 13) ^ rotl(b, 23);
      }
      function sms4Crypt(input, output, roundKey) {
        const x = new Array(4);
        const tmp = new Array(4);
        for (let i = 0; i < 4; i++) {
          tmp[0] = input[4 * i] & 255;
          tmp[1] = input[4 * i + 1] & 255;
          tmp[2] = input[4 * i + 2] & 255;
          tmp[3] = input[4 * i + 3] & 255;
          x[i] = tmp[0] << 24 | tmp[1] << 16 | tmp[2] << 8 | tmp[3];
        }
        for (let r = 0, mid; r < 32; r += 4) {
          mid = x[1] ^ x[2] ^ x[3] ^ roundKey[r + 0];
          x[0] ^= l1(byteSub(mid));
          mid = x[2] ^ x[3] ^ x[0] ^ roundKey[r + 1];
          x[1] ^= l1(byteSub(mid));
          mid = x[3] ^ x[0] ^ x[1] ^ roundKey[r + 2];
          x[2] ^= l1(byteSub(mid));
          mid = x[0] ^ x[1] ^ x[2] ^ roundKey[r + 3];
          x[3] ^= l1(byteSub(mid));
        }
        for (let j = 0; j < 16; j += 4) {
          output[j] = x[3 - j / 4] >>> 24 & 255;
          output[j + 1] = x[3 - j / 4] >>> 16 & 255;
          output[j + 2] = x[3 - j / 4] >>> 8 & 255;
          output[j + 3] = x[3 - j / 4] & 255;
        }
      }
      function sms4KeyExt(key, roundKey, cryptFlag) {
        const x = new Array(4);
        const tmp = new Array(4);
        for (let i = 0; i < 4; i++) {
          tmp[0] = key[0 + 4 * i] & 255;
          tmp[1] = key[1 + 4 * i] & 255;
          tmp[2] = key[2 + 4 * i] & 255;
          tmp[3] = key[3 + 4 * i] & 255;
          x[i] = tmp[0] << 24 | tmp[1] << 16 | tmp[2] << 8 | tmp[3];
        }
        x[0] ^= 2746333894;
        x[1] ^= 1453994832;
        x[2] ^= 1736282519;
        x[3] ^= 2993693404;
        for (let r = 0, mid; r < 32; r += 4) {
          mid = x[1] ^ x[2] ^ x[3] ^ CK[r + 0];
          roundKey[r + 0] = x[0] ^= l2(byteSub(mid));
          mid = x[2] ^ x[3] ^ x[0] ^ CK[r + 1];
          roundKey[r + 1] = x[1] ^= l2(byteSub(mid));
          mid = x[3] ^ x[0] ^ x[1] ^ CK[r + 2];
          roundKey[r + 2] = x[2] ^= l2(byteSub(mid));
          mid = x[0] ^ x[1] ^ x[2] ^ CK[r + 3];
          roundKey[r + 3] = x[3] ^= l2(byteSub(mid));
        }
        if (cryptFlag === DECRYPT) {
          for (let r = 0, mid; r < 16; r++) {
            mid = roundKey[r];
            roundKey[r] = roundKey[31 - r];
            roundKey[31 - r] = mid;
          }
        }
      }
      function sm4(inArray, key, cryptFlag, {
        padding = "pkcs#7",
        mode,
        iv = [],
        output = "string"
      } = {}) {
        if (mode === "cbc") {
          if (typeof iv === "string") iv = hexToArray(iv);
          if (iv.length !== 128 / 8) {
            throw new Error("iv is invalid");
          }
        }
        if (typeof key === "string") key = hexToArray(key);
        if (key.length !== 128 / 8) {
          throw new Error("key is invalid");
        }
        if (typeof inArray === "string") {
          if (cryptFlag !== DECRYPT) {
            inArray = utf8ToArray(inArray);
          } else {
            inArray = hexToArray(inArray);
          }
        } else {
          inArray = [...inArray];
        }
        if ((padding === "pkcs#5" || padding === "pkcs#7") && cryptFlag !== DECRYPT) {
          const paddingCount = BLOCK - inArray.length % BLOCK;
          for (let i = 0; i < paddingCount; i++) inArray.push(paddingCount);
        }
        const roundKey = new Array(ROUND);
        sms4KeyExt(key, roundKey, cryptFlag);
        const outArray = [];
        let lastVector = iv;
        let restLen = inArray.length;
        let point = 0;
        while (restLen >= BLOCK) {
          const input = inArray.slice(point, point + 16);
          const output2 = new Array(16);
          if (mode === "cbc") {
            for (let i = 0; i < BLOCK; i++) {
              if (cryptFlag !== DECRYPT) {
                input[i] ^= lastVector[i];
              }
            }
          }
          sms4Crypt(input, output2, roundKey);
          for (let i = 0; i < BLOCK; i++) {
            if (mode === "cbc") {
              if (cryptFlag === DECRYPT) {
                output2[i] ^= lastVector[i];
              }
            }
            outArray[point + i] = output2[i];
          }
          if (mode === "cbc") {
            if (cryptFlag !== DECRYPT) {
              lastVector = output2;
            } else {
              lastVector = input;
            }
          }
          restLen -= BLOCK;
          point += BLOCK;
        }
        if ((padding === "pkcs#5" || padding === "pkcs#7") && cryptFlag === DECRYPT) {
          const len = outArray.length;
          const paddingCount = outArray[len - 1];
          for (let i = 1; i <= paddingCount; i++) {
            if (outArray[len - i] !== paddingCount) throw new Error("padding is invalid");
          }
          outArray.splice(len - paddingCount, paddingCount);
        }
        if (output !== "array") {
          if (cryptFlag !== DECRYPT) {
            return ArrayToHex(outArray);
          } else {
            return arrayToUtf8(outArray);
          }
        } else {
          return outArray;
        }
      }
      module.exports = {
        encrypt(inArray, key, options) {
          return sm4(inArray, key, 1, options);
        },
        decrypt(inArray, key, options) {
          return sm4(inArray, key, 0, options);
        }
      };
    }
  });

  // node_modules/sm-crypto/src/index.js
  var require_src = __commonJS({
    "node_modules/sm-crypto/src/index.js"(exports, module) {
      module.exports = {
        sm2: require_sm2(),
        sm3: require_sm32(),
        sm4: require_sm4()
      };
    }
  });

  // src/abogus.ts
  var import_sm_crypto = __toESM(require_src());

  // src/websign.ts
  var WEB_SIGN_SALT = "A96D855A08C0A9707F8BEF0D9A527E4E";
  var UIFID_COOKIE_NAMES = ["uifid", "uifid_temp", "uifidtemp", "UIFID", "UIFID_TEMP", "UIFIDTEMP"];
  function pickUifid(cookies) {
    const map = /* @__PURE__ */ new Map();
    for (const c of cookies || []) if (c && c.name && c.value && !map.has(c.name)) map.set(c.name, c.value);
    for (const name of UIFID_COOKIE_NAMES) {
      const value = map.get(name);
      if (value) return { name, value };
    }
    return void 0;
  }
  function encodeFormComponent(input) {
    return encodeURIComponent(String(input)).replace(/[!'()~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, "+");
  }
  function encodeFormPairs(pairs) {
    return pairs.map(([k, v]) => `${encodeFormComponent(k)}=${encodeFormComponent(v)}`).join("&");
  }
  function utf8Bytes(input) {
    const out = [];
    for (let i = 0; i < input.length; i++) {
      let code = input.charCodeAt(i);
      if (code >= 55296 && code <= 56319 && i + 1 < input.length) {
        const next = input.charCodeAt(i + 1);
        if (next >= 56320 && next <= 57343) {
          code = 65536 + (code - 55296 << 10) + (next - 56320);
          i++;
        }
      }
      if (code < 128) out.push(code);
      else if (code < 2048) out.push(192 | code >> 6, 128 | code & 63);
      else if (code < 65536) out.push(224 | code >> 12, 128 | code >> 6 & 63, 128 | code & 63);
      else out.push(240 | code >> 18, 128 | code >> 12 & 63, 128 | code >> 6 & 63, 128 | code & 63);
    }
    return out;
  }
  function md5Hex(input) {
    const bytes = utf8Bytes(input);
    const msgLen = bytes.length;
    const bitLenLow = msgLen << 3 >>> 0;
    const bitLenHigh = Math.floor(msgLen / 536870912) >>> 0;
    bytes.push(128);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(bitLenLow & 255, bitLenLow >>> 8 & 255, bitLenLow >>> 16 & 255, bitLenLow >>> 24 & 255);
    bytes.push(bitLenHigh & 255, bitLenHigh >>> 8 & 255, bitLenHigh >>> 16 & 255, bitLenHigh >>> 24 & 255);
    let a0 = 1732584193, b0 = 4023233417, c0 = 2562383102, d0 = 271733878;
    const S = [
      7,
      12,
      17,
      22,
      7,
      12,
      17,
      22,
      7,
      12,
      17,
      22,
      7,
      12,
      17,
      22,
      5,
      9,
      14,
      20,
      5,
      9,
      14,
      20,
      5,
      9,
      14,
      20,
      5,
      9,
      14,
      20,
      4,
      11,
      16,
      23,
      4,
      11,
      16,
      23,
      4,
      11,
      16,
      23,
      4,
      11,
      16,
      23,
      6,
      10,
      15,
      21,
      6,
      10,
      15,
      21,
      6,
      10,
      15,
      21,
      6,
      10,
      15,
      21
    ];
    const K = [];
    for (let i = 0; i < 64; i++) K.push(Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
    const M = new Array(16);
    for (let offset = 0; offset < bytes.length; offset += 64) {
      for (let i = 0; i < 16; i++) {
        const j = offset + i * 4;
        M[i] = (bytes[j] | bytes[j + 1] << 8 | bytes[j + 2] << 16 | bytes[j + 3] << 24) >>> 0;
      }
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) {
          F = B & C | ~B & D;
          g = i;
        } else if (i < 32) {
          F = D & B | ~D & C;
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          F = B ^ C ^ D;
          g = (3 * i + 5) % 16;
        } else {
          F = C ^ (B | ~D);
          g = 7 * i % 16;
        }
        F = F + A + K[i] + M[g] >>> 0;
        A = D;
        D = C;
        C = B;
        B = B + (F << S[i] | F >>> 32 - S[i]) >>> 0;
      }
      a0 = a0 + A >>> 0;
      b0 = b0 + B >>> 0;
      c0 = c0 + C >>> 0;
      d0 = d0 + D >>> 0;
    }
    const hex = (n) => {
      let s = "";
      for (let i = 0; i < 4; i++) {
        const b = n >>> i * 8 & 255;
        s += (b < 16 ? "0" : "") + b.toString(16);
      }
      return s;
    };
    return hex(a0) + hex(b0) + hex(c0) + hex(d0);
  }
  function signWebQuery(pairs, uifid, timestampSec) {
    const stamp = String(Math.floor(timestampSec ?? Date.now() / 1e3));
    const covered = pairs.slice();
    if (!covered.some(([k]) => k === "uifid")) covered.push(["uifid", uifid]);
    covered.push(["timestamp", stamp]);
    const query = encodeFormPairs(covered);
    const signature = md5Hex(`${uifid}_${stamp}_${WEB_SIGN_SALT}_${query}`);
    return { query: `${query}&x-secsdk-web-signature=${signature}`, signature, timestamp: stamp };
  }

  // src/abogus.ts
  var sm3 = import_sm_crypto.default.sm3;
  var FIXED_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  var FIXED_FP = "1920|1080|1920|1080|0|0|0|0|0|0|0|0|0|0|0|0|Win32";
  function utf8Bytes2(input) {
    const out = [];
    for (let i = 0; i < input.length; i++) {
      let c = input.charCodeAt(i);
      if (c < 128) out.push(c);
      else if (c < 2048) {
        out.push(192 | c >> 6, 128 | c & 63);
      } else if (c >= 55296 && c <= 56319 && i + 1 < input.length) {
        const c2 = input.charCodeAt(++i);
        const cp = 65536 + ((c & 1023) << 10) + (c2 & 1023);
        out.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
      } else {
        out.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
      }
    }
    return out;
  }
  function getUserAgent() {
    return FIXED_UA;
  }
  function getDevice() {
    return { windowFingerprint: FIXED_FP };
  }
  var CHARACTER = "Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe";
  var CHARACTER2 = "ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe";
  var CHARACTER_LIST = [CHARACTER, CHARACTER2];
  var UA_KEY2 = [0, 1, 14];
  var BIG_ARRAY = [
    121,
    243,
    55,
    234,
    103,
    36,
    47,
    228,
    30,
    231,
    106,
    6,
    115,
    95,
    78,
    101,
    250,
    207,
    198,
    50,
    139,
    227,
    220,
    105,
    97,
    143,
    34,
    28,
    194,
    215,
    18,
    100,
    159,
    160,
    43,
    8,
    169,
    217,
    180,
    120,
    247,
    45,
    90,
    11,
    27,
    197,
    46,
    3,
    84,
    72,
    5,
    68,
    62,
    56,
    221,
    75,
    144,
    79,
    73,
    161,
    178,
    81,
    64,
    187,
    134,
    117,
    186,
    118,
    16,
    241,
    130,
    71,
    89,
    147,
    122,
    129,
    65,
    40,
    88,
    150,
    110,
    219,
    199,
    255,
    181,
    254,
    48,
    4,
    195,
    248,
    208,
    32,
    116,
    167,
    69,
    201,
    17,
    124,
    125,
    104,
    96,
    83,
    80,
    127,
    236,
    108,
    154,
    126,
    204,
    15,
    20,
    135,
    112,
    158,
    13,
    1,
    188,
    164,
    210,
    237,
    222,
    98,
    212,
    77,
    253,
    42,
    170,
    202,
    26,
    22,
    29,
    182,
    251,
    10,
    173,
    152,
    58,
    138,
    54,
    141,
    185,
    33,
    157,
    31,
    252,
    132,
    233,
    235,
    102,
    196,
    191,
    223,
    240,
    148,
    39,
    123,
    92,
    82,
    128,
    109,
    57,
    24,
    38,
    113,
    209,
    245,
    2,
    119,
    153,
    229,
    189,
    214,
    230,
    174,
    232,
    63,
    52,
    205,
    86,
    140,
    66,
    175,
    111,
    171,
    246,
    133,
    238,
    193,
    99,
    60,
    74,
    91,
    225,
    51,
    76,
    37,
    145,
    211,
    166,
    151,
    213,
    206,
    0,
    200,
    244,
    176,
    218,
    44,
    184,
    172,
    49,
    216,
    93,
    168,
    53,
    21,
    183,
    41,
    67,
    85,
    224,
    155,
    226,
    242,
    87,
    177,
    146,
    70,
    190,
    12,
    162,
    19,
    137,
    114,
    25,
    165,
    163,
    192,
    23,
    59,
    9,
    94,
    179,
    107,
    35,
    7,
    142,
    131,
    239,
    203,
    149,
    136,
    61,
    249,
    14,
    156
  ];
  var SORT_INDEX = [
    18,
    20,
    52,
    26,
    30,
    34,
    58,
    38,
    40,
    53,
    42,
    21,
    27,
    54,
    55,
    31,
    35,
    57,
    39,
    41,
    43,
    22,
    28,
    32,
    60,
    36,
    23,
    29,
    33,
    37,
    44,
    45,
    59,
    46,
    47,
    48,
    49,
    50,
    24,
    25,
    65,
    66,
    70,
    71
  ];
  var SORT_INDEX_2 = [
    18,
    20,
    26,
    30,
    34,
    38,
    40,
    42,
    21,
    27,
    31,
    35,
    39,
    41,
    43,
    22,
    28,
    32,
    36,
    23,
    29,
    33,
    37,
    44,
    45,
    46,
    47,
    48,
    49,
    50,
    24,
    25,
    52,
    53,
    54,
    55,
    57,
    58,
    59,
    60,
    65,
    66,
    70,
    71
  ];
  function jsShiftRight(val, n) {
    return val % 4294967296 >>> n;
  }
  function toCharArray(s) {
    return Array.from(s).map((c) => c.charCodeAt(0));
  }
  function toCharStr(arr2) {
    return arr2.map((n) => String.fromCharCode(n)).join("");
  }
  function generateRandomBytes(length = 3) {
    const result = [];
    for (let i = 0; i < length; i++) {
      const rd = Math.floor(Math.random() * 1e4);
      result.push(
        String.fromCharCode(rd & 255 & 170 | 1),
        String.fromCharCode(rd & 255 & 85 | 2),
        String.fromCharCode(jsShiftRight(rd, 8) & 170 | 5),
        String.fromCharCode(jsShiftRight(rd, 8) & 85 | 40)
      );
    }
    return result.join("");
  }
  function sm3ToArray(input) {
    const sm3Func = sm3;
    let hexResult;
    if (typeof input === "string") {
      const bytes = utf8Bytes2(input);
      hexResult = sm3Func(bytes);
    } else {
      hexResult = sm3Func(input);
    }
    const result = [];
    for (let i = 0; i < hexResult.length; i += 2) {
      result.push(parseInt(hexResult.slice(i, i + 2), 16));
    }
    return result;
  }
  function rc4Encrypt2(key, plaintext) {
    const S = Array.from({ length: 256 }, (_, i2) => i2);
    let j = 0;
    for (let i2 = 0; i2 < 256; i2++) {
      j = (j + S[i2] + key[i2 % key.length]) % 256;
      [S[i2], S[j]] = [S[j], S[i2]];
    }
    let i = 0;
    j = 0;
    const ciphertext = [];
    for (const char of plaintext) {
      i = (i + 1) % 256;
      j = (j + S[i]) % 256;
      [S[i], S[j]] = [S[j], S[i]];
      const K = S[(S[i] + S[j]) % 256];
      ciphertext.push(char.charCodeAt(0) ^ K);
    }
    return ciphertext;
  }
  function base64Encode(inputString, alphabetIndex = 0) {
    const alphabet = CHARACTER_LIST[alphabetIndex];
    let binaryString = "";
    for (const char of inputString) {
      binaryString += char.charCodeAt(0).toString(2).padStart(8, "0");
    }
    const paddingLength = (6 - binaryString.length % 6) % 6;
    binaryString += "0".repeat(paddingLength);
    let output = "";
    for (let i = 0; i < binaryString.length; i += 6) {
      const index = parseInt(binaryString.slice(i, i + 6), 2);
      output += alphabet[index];
    }
    output += "=".repeat(Math.floor(paddingLength / 2));
    return output;
  }
  function abogusEncode(abogusBytes, alphabetIndex) {
    const alphabet = CHARACTER_LIST[alphabetIndex];
    const result = [];
    for (let i = 0; i < abogusBytes.length; i += 3) {
      let n;
      if (i + 2 < abogusBytes.length) {
        n = abogusBytes.charCodeAt(i) << 16 | abogusBytes.charCodeAt(i + 1) << 8 | abogusBytes.charCodeAt(i + 2);
      } else if (i + 1 < abogusBytes.length) {
        n = abogusBytes.charCodeAt(i) << 16 | abogusBytes.charCodeAt(i + 1) << 8;
      } else {
        n = abogusBytes.charCodeAt(i) << 16;
      }
      const shifts = [18, 12, 6, 0];
      const masks = [16515072, 258048, 4032, 63];
      for (let idx = 0; idx < 4; idx++) {
        if (shifts[idx] === 6 && i + 1 >= abogusBytes.length) break;
        if (shifts[idx] === 0 && i + 2 >= abogusBytes.length) break;
        result.push(alphabet[(n & masks[idx]) >> shifts[idx]]);
      }
    }
    const padding = (4 - result.length % 4) % 4;
    result.push("=".repeat(padding));
    return result.join("");
  }
  function transformBytes(bytesList, bigArray) {
    const bytesStr = toCharStr(bytesList);
    const resultStr = [];
    let indexB = bigArray[1];
    let initialValue = 0;
    let valueE = 0;
    for (let index = 0; index < bytesStr.length; index++) {
      const char = bytesStr[index];
      if (index === 0) {
        initialValue = bigArray[indexB];
        const sumInitial2 = indexB + initialValue;
        bigArray[1] = initialValue;
        bigArray[indexB] = indexB;
        const charValue = char.charCodeAt(0);
        const adjustedSum = sumInitial2 % bigArray.length;
        const valueF = bigArray[adjustedSum];
        resultStr.push(String.fromCharCode(charValue ^ valueF));
      } else {
        let sumInitial2 = initialValue + valueE;
        const charValue = char.charCodeAt(0);
        sumInitial2 = sumInitial2 % bigArray.length;
        const valueF = bigArray[sumInitial2];
        resultStr.push(String.fromCharCode(charValue ^ valueF));
      }
      valueE = bigArray[(index + 2) % bigArray.length];
      const sumInitial = (indexB + valueE) % bigArray.length;
      initialValue = bigArray[sumInitial];
      bigArray[sumInitial] = bigArray[(index + 2) % bigArray.length];
      bigArray[(index + 2) % bigArray.length] = initialValue;
      indexB = sumInitial;
    }
    return resultStr.join("");
  }
  function getABogus(params, body = "", opts = {}) {
    const userAgent = opts.userAgent || getUserAgent();
    const browserFp = opts.fingerprint || getDevice().windowFingerprint;
    const requestOptions = opts.options || [0, 1, 14];
    const salt = "cus";
    const aid = 6383;
    const pageId = 0;
    const bigArray = [...BIG_ARRAY];
    const addSalt = (param) => param + salt;
    const paramsToArray = (param, shouldAddSalt = true) => {
      const processed = typeof param === "string" && shouldAddSalt ? addSalt(param) : param;
      return sm3ToArray(processed);
    };
    const startEncryption = Date.now();
    const array1 = paramsToArray(paramsToArray(params));
    const array2 = paramsToArray(paramsToArray(body));
    const encryptedUa = rc4Encrypt2(UA_KEY2, userAgent);
    const base64Ua = base64Encode(toCharStr(encryptedUa), 1);
    const array3 = paramsToArray(base64Ua, false);
    const endEncryption = Date.now();
    const abDir = {
      8: 3,
      18: 44,
      66: 0,
      69: 0,
      70: 0,
      71: 0
    };
    abDir[20] = startEncryption >> 24 & 255;
    abDir[21] = startEncryption >> 16 & 255;
    abDir[22] = startEncryption >> 8 & 255;
    abDir[23] = startEncryption & 255;
    abDir[24] = Math.floor(startEncryption / 256 / 256 / 256 / 256) >> 0;
    abDir[25] = Math.floor(startEncryption / 256 / 256 / 256 / 256 / 256) >> 0;
    abDir[26] = requestOptions[0] >> 24 & 255;
    abDir[27] = requestOptions[0] >> 16 & 255;
    abDir[28] = requestOptions[0] >> 8 & 255;
    abDir[29] = requestOptions[0] & 255;
    abDir[30] = Math.floor(requestOptions[1] / 256) & 255;
    abDir[31] = requestOptions[1] % 256 & 255;
    abDir[32] = requestOptions[1] >> 24 & 255;
    abDir[33] = requestOptions[1] >> 16 & 255;
    abDir[34] = requestOptions[2] >> 24 & 255;
    abDir[35] = requestOptions[2] >> 16 & 255;
    abDir[36] = requestOptions[2] >> 8 & 255;
    abDir[37] = requestOptions[2] & 255;
    abDir[38] = array1[21];
    abDir[39] = array1[22];
    abDir[40] = array2[21];
    abDir[41] = array2[22];
    abDir[42] = array3[23];
    abDir[43] = array3[24];
    abDir[44] = endEncryption >> 24 & 255;
    abDir[45] = endEncryption >> 16 & 255;
    abDir[46] = endEncryption >> 8 & 255;
    abDir[47] = endEncryption & 255;
    abDir[48] = abDir[8];
    abDir[49] = Math.floor(endEncryption / 256 / 256 / 256 / 256) >> 0;
    abDir[50] = Math.floor(endEncryption / 256 / 256 / 256 / 256 / 256) >> 0;
    abDir[51] = pageId >> 24 & 255;
    abDir[52] = pageId >> 16 & 255;
    abDir[53] = pageId >> 8 & 255;
    abDir[54] = pageId & 255;
    abDir[55] = pageId;
    abDir[56] = aid;
    abDir[57] = aid & 255;
    abDir[58] = aid >> 8 & 255;
    abDir[59] = aid >> 16 & 255;
    abDir[60] = aid >> 24 & 255;
    abDir[64] = browserFp.length;
    abDir[65] = browserFp.length;
    const sortedValues = SORT_INDEX.map((i) => abDir[i] || 0);
    const edgeFpArray = toCharArray(browserFp);
    let abXor = (browserFp.length & 255) >> (8 & 255);
    for (let i = 0; i < SORT_INDEX_2.length - 1; i++) {
      if (i === 0) {
        abXor = abDir[SORT_INDEX_2[i]] || 0;
      }
      abXor ^= abDir[SORT_INDEX_2[i + 1]] || 0;
    }
    sortedValues.push(...edgeFpArray);
    sortedValues.push(abXor);
    const abogusBytes = generateRandomBytes() + transformBytes(sortedValues, bigArray);
    const abogus = abogusEncode(abogusBytes, 0);
    return {
      params: `${params}&a_bogus=${abogus}`,
      abogus,
      userAgent,
      body
    };
  }
  function signDouyinParts(params, userAgent, fingerprint) {
    const parts = Object.entries(params).map(([k, v]) => [k, String(v)]);
    const paramStr = parts.map(([k, v]) => `${encodeFormComponent(k)}=${encodeFormComponent(v)}`).join("&");
    const result = getABogus(paramStr, "", { userAgent, fingerprint: fingerprint || FIXED_FP });
    parts.push(["a_bogus", result.abogus]);
    return { parts, abogus: result.abogus };
  }

  // src/mstoken.ts
  var MS_URL = "https://mssdk.bytedance.com/web/r/token?ms_appid=6383&msToken=T4bNG9W2rKF7hBNwaYssDErnJEobDAk641DFaOn4hcsfAM8slpbZeKPM4Ml4rhDQq18iY8nQ0JR3J87SLZtDiDqtZdZawfBjCWAgtolQsoEtG6MLETvo4fwr7F28zGJUFDdJgKEZHibNR0QshVBv28ygsQsJDzerKAtsgj9Pn5WsxyS1vfkiX3I%3D";
  var MS_PAYLOAD = { magic: 538969122, version: 1, dataType: 8, strData: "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", ulr: 0 };
  var cached = "";
  async function fetchRealMsToken(timeoutMs = 15e3) {
    if (cached) return cached;
    try {
      const res = await flare.http.request({
        method: "POST",
        url: MS_URL,
        headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36" },
        body: { type: "json", value: { ...MS_PAYLOAD, tspFromClient: Date.now() } },
        timeoutMillis: timeoutMs
      });
      const headers = res?.headers || {};
      const lines = [];
      for (const [k, v] of Object.entries(headers)) {
        if (k.toLowerCase() !== "set-cookie") continue;
        if (Array.isArray(v)) for (const x of v) lines.push(String(x));
        else if (typeof v === "string") lines.push(v);
      }
      const okToken = (t) => !!t && t.length >= 60 && t.length <= 400 && /^[A-Za-z0-9_\-.%=]+$/.test(t);
      for (const line of lines) {
        const m = /(?:^|[;, ])msToken=([^;]+)/.exec(line);
        const t = m && m[1] ? m[1].trim() : "";
        if (okToken(t)) {
          cached = t;
          return cached;
        }
      }
      for (const [k, v] of Object.entries(headers)) {
        if (k.toLowerCase() !== "x-ms-token") continue;
        const raw = Array.isArray(v) ? String(v[0] || "") : String(v || "");
        const t = raw.trim();
        if (okToken(t)) {
          cached = t;
          return cached;
        }
      }
    } catch {
    }
    return "";
  }

  // src/plugin.ts
  var ORIGIN = "https://www.douyin.com";
  var HOST = "www.douyin.com";
  var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
  var UA_VERSION = "142.0.0.0";
  var FP_STORE = "douyinDevice";
  var CAPABILITIES = {
    "flare.datasource.timeline/v1": ["page"],
    "flare.datasource.profile/v1": ["byId", "byHandle", "timeline"],
    "flare.datasource.post/v1": ["detail", "context"],
    "flare.datasource.relation/v1": ["state", "mutate"],
    "flare.datasource.search/v1": ["searchPage"]
  };
  var STORE = "douyinFollowing";
  var CACHE_STORE = "douyinTimelineCache";
  var CACHE_PREFIX = "a:";
  var MAX_FETCH_PER_REFRESH = 12;
  var FETCH_CONCURRENCY = 4;
  var REFRESH_DEADLINE_MS = 1e4;
  var REQUEST_TIMEOUT_MS = 7e3;
  var callStartedAt = 0;
  var REFRESH_MIN_INTERVAL_MS = 2e4;
  var PER_AUTHOR_COUNT = 6;
  var LOGIN_COOKIE_WAIT_MS = 12e3;
  function fail(code, key, message) {
    const text = str(message).trim() || key || "Plugin error";
    throw flare.error({ code, message: { value: text.slice(0, 1e3) } });
  }
  function guarded(fn) {
    return async (...args) => {
      try {
        return await fn(...args);
      } catch (e) {
        if (e && e.__flarePluginErrorV1 !== void 0) throw e;
        fail("Remote", "error.unexpected", `\u6296\u97F3\u63D2\u4EF6\u5185\u90E8\u9519\u8BEF\uFF1A${String(e?.message || e).slice(0, 300)}`);
      }
    };
  }
  function asObj(v) {
    return typeof v === "object" && v !== null && !Array.isArray(v) ? v : void 0;
  }
  function arr(v) {
    return Array.isArray(v) ? v : [];
  }
  function str(v) {
    return typeof v === "string" ? v : v == null ? "" : String(v);
  }
  function firstUrl(v) {
    for (const raw of arr(v?.url_list)) {
      if (typeof raw !== "string" || !raw) continue;
      const u = raw.startsWith("//") ? "https:" + raw : raw.replace(/^http:\/\//, "https://");
      if (u.startsWith("https://")) return u;
    }
    return void 0;
  }
  function cookiesFromCredential(raw) {
    const obj = asObj(raw);
    return arr(obj?.cookies).map(asObj).filter(Boolean).map((c) => ({ name: str(c.name), value: str(c.value) })).filter((c) => c.name && c.value);
  }
  function cookieValue(cookies, name) {
    return cookies.find((c) => c.name === name)?.value || "";
  }
  async function readSession(context) {
    if (context.scope !== "account" || !context.credentialAvailable) return { cookies: [] };
    try {
      return { cookies: cookiesFromCredential(await flare.credential.read()) };
    } catch {
      return { cookies: [] };
    }
  }
  async function updateCookies(headers, context) {
    if (context.scope !== "account" || !context.credentialAvailable) return;
    try {
      const updates = [];
      for (const [k, vals] of Object.entries(headers || {})) {
        if (k.toLowerCase() !== "set-cookie") continue;
        for (const line of vals) {
          const m = /^([^=;\s]+)=([^;]*)/.exec(line);
          if (m && m[1] && m[2]) updates.push({ name: m[1], value: m[2] });
        }
      }
      if (!updates.length) return;
      const existing = cookiesFromCredential(await flare.credential.read());
      const map = new Map(existing.map((c) => [c.name, c.value]));
      for (const c of updates) map.set(c.name, c.value);
      await flare.credential.replace({ cookies: [...map.entries()].map(([name, value]) => ({ name, value })) });
    } catch {
    }
  }
  var deviceMemo = /* @__PURE__ */ new Map();
  function screenSizeOf(cookies) {
    const sw = parseInt(cookieValue(cookies, "dy_swidth"), 10);
    const sh = parseInt(cookieValue(cookies, "dy_sheight"), 10);
    return {
      w: Number.isFinite(sw) && sw >= 320 && sw <= 8e3 ? sw : 1920,
      h: Number.isFinite(sh) && sh >= 320 && sh <= 8e3 ? sh : 1080
    };
  }
  function genBrowserFp(cookies, platform = "Win32") {
    const { w, h } = screenSizeOf(cookies);
    const availH = Math.max(h - 48, 1);
    const innerH = Math.max(availH - 85, 1);
    return `${w}|${innerH}|${w}|${availH}|0|0|0|0|${w}|${h}|${w}|${availH}|${w}|${innerH}|24|24|${platform}`;
  }
  function browserFpKey(cookies) {
    const { w, h } = screenSizeOf(cookies);
    return `${w}x${h}`;
  }
  async function deviceOf(context) {
    const owner = context?.accountId || "local";
    const memo = deviceMemo.get(owner);
    if (memo) return memo;
    let info = {};
    try {
      if (flare.storage?.open) {
        const snap = await flare.storage.open(FP_STORE).read();
        const saved = asObj(asObj(snap.values)?.[owner]);
        if (saved) info = { bfp: str(saved.bfp) || void 0, bfpKey: str(saved.bfpKey) || void 0, webid: str(saved.webid) || void 0, wAt: numeric(saved.wAt), fakeMs: str(saved.fakeMs) || void 0 };
      }
    } catch {
    }
    deviceMemo.set(owner, info);
    return info;
  }
  async function saveDevice(context, patch) {
    const owner = context?.accountId || "local";
    const cur = await deviceOf(context);
    const next = { ...cur, ...patch };
    deviceMemo.set(owner, next);
    try {
      if (flare.storage?.open) await flare.storage.open(FP_STORE).write({ set: { [owner]: next } });
    } catch {
    }
  }
  function baseParams(cookies) {
    const cpu = parseInt(cookieValue(cookies, "device_web_cpu_core"), 10);
    const mem = parseInt(cookieValue(cookies, "device_web_memory_size"), 10);
    const { w: screenW, h: screenH } = screenSizeOf(cookies);
    return {
      device_platform: "webapp",
      aid: "6383",
      channel: "channel_pc_web",
      pc_client_type: 1,
      pc_libra_divert: "Windows",
      update_version_code: "170400",
      support_h265: 1,
      support_dash: 1,
      publish_video_strategy_type: 2,
      version_code: "290100",
      version_name: "29.1.0",
      cookie_enabled: "true",
      screen_width: screenW,
      screen_height: screenH,
      browser_language: "zh-CN",
      browser_platform: "Win32",
      browser_name: "Chrome",
      browser_version: UA_VERSION,
      browser_online: "true",
      engine_name: "Blink",
      engine_version: UA_VERSION,
      os_name: "Windows",
      os_version: "10",
      cpu_core_num: Number.isFinite(cpu) && cpu > 0 && cpu <= 256 ? cpu : 8,
      device_memory: Number.isFinite(mem) && mem > 0 && mem <= 256 ? mem : 8,
      platform: "PC",
      downlink: 10,
      effective_type: "4g",
      round_trip_time: 100,
      msToken: ""
    };
  }
  var COOKIE_NAME_RE = /^[!#$%&'*+.^_`|~0-9A-Za-z-]{1,128}$/;
  var COOKIE_VALUE_MAX = 4096;
  var COOKIE_COUNT_MAX = 64;
  var COOKIE_PRIORITY = [
    "sessionid",
    "sessionid_ss",
    "sid_tt",
    "sid_guard",
    "uid_tt",
    "uid_tt_ss",
    "sid_ucp_v1",
    "ssid_ucp_v1",
    "uid_ucp_v1",
    "passport_auth_status",
    "passport_auth_status_ss",
    "passport_csrf_token",
    "passport_csrf_token_default",
    "passport_assist_user",
    "passport_mfa_token",
    "ttwid",
    "msToken",
    "s_v_web_id",
    "verifyFp",
    "UIFID",
    "UIFID_TEMP",
    "webid",
    "user_unique_id",
    "odin_tt",
    "n_mh",
    "web_sign_token",
    "x_tt_token",
    "__ac_nonce",
    "__ac_signature",
    "__ac_referer",
    "bd_ticket_guard_client_data",
    "bd_ticket_guard_ticket",
    "bd_ticket_guard_tssign",
    "bd_ticket_guard_did",
    "bd_ticket_guard_pubKey",
    "bd_ticket_guard_regenerate_keys_time",
    "bd_ticket_guard_generate_ticket_time",
    "bd_ticket_guard_client_data",
    "bd_ticket_guard_client_data_v2",
    "bd-web-sign-page-guard",
    "bd_ticket_guard_consumer_version",
    "bd_ticket_guard_core_version",
    "sdk_source_info",
    "has_biz_token",
    "biz_trace_id",
    "d_ticket",
    "device_web_cpu_core",
    "device_web_memory_size",
    "dy_sheight",
    "dy_swidth"
  ];
  var COOKIE_PRIORITY_RANK = new Map(COOKIE_PRIORITY.map((n, i) => [n, i]));
  function cleanCookieValue(v) {
    let out = "";
    for (const ch of String(v)) {
      const code = ch.codePointAt(0) || 0;
      if (code >= 33 && code <= 126 && code !== 34 && code !== 44 && code !== 59) out += ch;
      else out += encodeURIComponent(ch);
    }
    return out;
  }
  function sanitizeCookies(cookies) {
    const map = /* @__PURE__ */ new Map();
    for (const c of cookies || []) {
      if (!c || typeof c.name !== "string" || typeof c.value !== "string") continue;
      const name = c.name.trim();
      if (!COOKIE_NAME_RE.test(name)) continue;
      const value = cleanCookieValue(c.value);
      if (value.length > COOKIE_VALUE_MAX) continue;
      map.set(name, value);
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }
  function requestCookies(cookies) {
    const all = sanitizeCookies(cookies);
    if (all.length <= COOKIE_COUNT_MAX) return all;
    const ranked = all.map((c, idx) => ({ c, rank: COOKIE_PRIORITY_RANK.has(c.name) ? COOKIE_PRIORITY_RANK.get(c.name) : 1e3 + idx }));
    ranked.sort((a, b) => a.rank - b.rank);
    return ranked.slice(0, COOKIE_COUNT_MAX).map((x) => x.c);
  }
  async function stableFakeMsToken(context) {
    const dev = await deviceOf(context);
    if (dev.fakeMs && dev.fakeMs.length >= 100) return dev.fakeMs;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let out = "";
    for (let i = 0; i < 120; i++) out += chars[Math.floor(Math.random() * chars.length)];
    await saveDevice(context, { fakeMs: out });
    return out;
  }
  async function ensureSessionMsToken(cookies, context) {
    const dev = await deviceOf(context);
    const existing = cookieValue(cookies, "msToken");
    if (existing && existing.length >= 60 && existing !== dev.fakeMs) return { cookies, token: existing, src: "cookie" };
    let token = "";
    let src = "";
    try {
      token = await fetchRealMsToken(3500);
      if (token) src = "mssdk";
    } catch {
    }
    if (!token) {
      token = existing && existing === dev.fakeMs ? existing : await stableFakeMsToken(context);
      src = "stable";
    }
    const next = [...cookies.filter((c) => c.name !== "msToken"), { name: "msToken", value: token }];
    if (context && context.scope === "account" && context.credentialAvailable) {
      try {
        const fresh = cookiesFromCredential(await flare.credential.read());
        const map = new Map(fresh.map((c) => [c.name, c.value]));
        map.set("msToken", token);
        await flare.credential.replace({ cookies: sanitizeCookies([...map.entries()].map(([name, value]) => ({ name, value }))) });
      } catch {
      }
    }
    return { cookies: next, token, src };
  }
  async function apiGet(path, params, cookies, context, referer, opts) {
    const dev = await deviceOf(context);
    const fpKey = browserFpKey(cookies);
    let bfp = dev.bfp;
    if (!bfp || dev.bfpKey !== fpKey || opts?.freshFp) {
      bfp = genBrowserFp(cookies);
      if (context) await saveDevice(context, { bfp, bfpKey: fpKey });
    }
    const p = { ...baseParams(cookies), ...params };
    let reqCookiesBase = cookies;
    let ms = cookieValue(cookies, "msToken");
    if (!ms) {
      if (path.includes("/search/")) {
        const ensured = await ensureSessionMsToken(cookies, context);
        ms = ensured.token;
        reqCookiesBase = ensured.cookies;
      } else {
        ms = await stableFakeMsToken(context);
        reqCookiesBase = [...cookies.filter((c) => c.name !== "msToken"), { name: "msToken", value: ms }];
      }
    }
    p.msToken = ms;
    delete p.verifyFp;
    delete p.fp;
    delete p.uifid;
    const sV = cookieValue(cookies, "s_v_web_id") || cookieValue(cookies, "verifyFp");
    const verifyFp = sV.startsWith("verify_") ? sV : "";
    const webid = cookieValue(cookies, "webid") || cookieValue(cookies, "user_unique_id") || dev.webid || "";
    if (webid) p.webid = webid;
    const isSearch = path.includes("/search/");
    if (!isSearch) {
      const legacyUifid = cookieValue(cookies, "UIFID");
      if (legacyUifid) p.uifid = legacyUifid;
    }
    const { parts } = signDouyinParts(p, UA, bfp);
    if (verifyFp) {
      parts.push(["verifyFp", verifyFp]);
      parts.push(["fp", verifyFp]);
    }
    const ui = isSearch ? pickUifid(cookies) : void 0;
    let query = encodeFormPairs(parts);
    const headers = {
      "User-Agent": UA,
      Referer: referer || ORIGIN + "/",
      Accept: "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9"
    };
    if (ui) {
      const signed = signWebQuery(parts, ui.value);
      query = signed.query;
      if (/^[\x21-\x7e]+$/.test(ui.value)) {
        headers["uifid"] = ui.value;
        headers["x-secsdk-web-signature"] = signed.signature;
        headers["x-secsdk-web-expire"] = signed.timestamp;
      }
    }
    const url = `${ORIGIN}${path}?${query}`;
    const sent = requestCookies(reqCookiesBase);
    const req = (redirect) => ({
      method: "GET",
      url,
      cookies: sent,
      headers,
      timeoutMillis: REQUEST_TIMEOUT_MS,
      ...redirect ? { redirect } : {}
    });
    const hostErrText = (e) => {
      const code = str(e?.code);
      const msg = str(e?.message);
      return (code && msg && msg !== code ? `${code}\uFF1A${msg}` : code || msg || String(e)).slice(0, 180);
    };
    let res;
    try {
      res = await flare.http.request(req());
    } catch (e) {
      const code = str(e?.code);
      if (code === "host.invalid-request") {
        try {
          res = await flare.http.request(req("manual"));
        } catch (e2) {
          fail("Remote", "error.network", `\u6296\u97F3\u8BF7\u6C42\u5931\u8D25\uFF1A${hostErrText(e2)} \xB7 ${path} cookies=${cookies.length}\u2192${sent.length}`);
        }
      } else {
        fail("Remote", "error.network", `\u6296\u97F3\u8BF7\u6C42\u5931\u8D25\uFF1A${hostErrText(e)} \xB7 ${path} cookies=${cookies.length}\u2192${sent.length}`);
      }
    }
    if (context) await updateCookies(res.headers, context);
    if (res.status >= 300 && res.status < 400) {
      const loc = str(res.redirectUrl) || str(asObj(res.headers)?.location) || "-";
      fail("Remote", "error.http", `\u6296\u97F3\u8BF7\u6C42\u88AB\u91CD\u5B9A\u5411\uFF08HTTP ${res.status} \u2192 ${String(loc).slice(0, 120)}\uFF09`);
    }
    if (res.status < 200 || res.status >= 300) fail("Remote", "error.http", `\u6296\u97F3\u8BF7\u6C42\u5931\u8D25\uFF08HTTP ${res.status}\uFF09\xB7 ${path} cookies=${cookies.length}\u2192${sent.length}`);
    if (!res.body.trim()) fail("Remote", "error.empty", "\u6296\u97F3\u8FD4\u56DE\u7A7A\u5185\u5BB9\uFF0C\u767B\u5F55\u6001\u53EF\u80FD\u5DF2\u5931\u6548");
    try {
      return asObj(JSON.parse(res.body)) || {};
    } catch {
      fail("InvalidResponse", "error.json", "\u6296\u97F3\u54CD\u5E94\u4E0D\u662F\u6709\u6548 JSON");
    }
    return {};
  }
  async function ensureWebid(cookies, context) {
    const fromCookie = cookieValue(cookies, "webid") || cookieValue(cookies, "user_unique_id");
    if (fromCookie) return fromCookie;
    const dev = await deviceOf(context);
    if (dev.webid) return dev.webid;
    if (dev.wAt && Date.now() - dev.wAt < 6 * 36e5) return "";
    await saveDevice(context, { wAt: Date.now() });
    try {
      const res = await flare.http.request({
        method: "GET",
        url: ORIGIN + "/?recommend=1",
        cookies: requestCookies(cookies),
        headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "zh-CN,zh;q=0.9" },
        timeoutMillis: 6e3
      });
      if (res.status >= 200 && res.status < 300) {
        const body = res.body || "";
        const m = /\\?"user_unique_id\\?":\\?"(\d+)\\?"/.exec(body) || /user_unique_id["\\:]+(\d+)/.exec(body);
        if (m && m[1]) {
          await saveDevice(context, { webid: m[1] });
          return m[1];
        }
      }
    } catch {
    }
    return "";
  }
  async function profileSelf(cookies, context) {
    const data = await apiGet("/aweme/v1/web/user/profile/self/", {}, cookies, context);
    const user = asObj(data.user);
    if (!user || !str(user.uid || user.id_str)) return void 0;
    return mapProfile(user);
  }
  function mapProfile(user, preferSecUid = false) {
    const sec = str(user.sec_uid);
    const id = preferSecUid && sec ? sec : str(user.uid || user.id_str || sec);
    return {
      key: { id, host: HOST },
      handle: str(user.unique_id || user.short_id || sec || user.nickname || id),
      displayName: str(user.nickname || "\u6296\u97F3\u7528\u6237"),
      avatarUrl: firstUrl(user.avatar_thumb) || firstUrl(user.avatar_larger) || firstUrl(user.avatar_medium),
      description: user.signature ? { format: "plain", value: str(user.signature) } : void 0,
      url: sec ? `${ORIGIN}/user/${sec}` : void 0,
      followersCount: numeric(user.follower_count),
      followingCount: numeric(user.following_count),
      postsCount: numeric(user.aweme_count)
    };
  }
  function numeric(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : void 0;
  }
  async function fetchFollowing(cookies, secUid, userId, deadlineAt) {
    const users = [];
    const seen = /* @__PURE__ */ new Set();
    let offset = 0;
    let total = 0;
    let complete = false;
    const budgetEnd = deadlineAt ?? (callStartedAt ? callStartedAt + REFRESH_DEADLINE_MS : Date.now() + REFRESH_DEADLINE_MS);
    for (let page = 0; page < 30; page++) {
      if (Date.now() > budgetEnd) break;
      const data = await apiGet("/aweme/v1/web/user/following/list/", {
        user_id: userId,
        sec_user_id: secUid,
        offset,
        min_time: 0,
        max_time: 0,
        count: 20,
        source_type: 4,
        gps_access: 0,
        address_book_access: 0,
        is_top: 1
      }, cookies);
      const list = arr(data.followings);
      for (const raw of list) {
        const u = asObj(raw);
        if (!u) continue;
        const id = str(u.uid || u.sec_uid);
        const sec = str(u.sec_uid);
        if (!id || !sec || seen.has(id)) continue;
        seen.add(id);
        users.push({ id, secUid: sec, name: str(u.nickname || id), avatar: firstUrl(u.avatar_thumb) || firstUrl(u.avatar_larger) });
      }
      total = numeric(data.total) ?? total;
      if (!list.length || data.has_more !== void 0 && data.has_more !== 1) {
        complete = true;
        break;
      }
      offset = numeric(data.offset ?? data.min_time) ?? offset + list.length;
      if (total && users.length >= total) {
        complete = true;
        break;
      }
    }
    return { users, complete };
  }
  async function saveFollowing(owner, users, updatedAt) {
    if (!flare.storage?.open) return;
    await flare.storage.open(STORE).write({ set: { [owner]: { users, updatedAt } } });
  }
  async function readFollowing(owner) {
    if (!flare.storage?.open) return [];
    try {
      const snap = await flare.storage.open(STORE).read();
      const entry = asObj(snap.values?.[owner]);
      return arr(entry?.users).map(asObj).filter(Boolean).map((u) => ({ id: str(u.id), secUid: str(u.secUid), name: str(u.name), avatar: str(u.avatar) || void 0 })).filter((u) => u.id && u.secUid);
    } catch {
      return [];
    }
  }
  async function readFollowingUpdatedAt(owner) {
    if (!flare.storage?.open) return 0;
    try {
      const snap = await flare.storage.open(STORE).read();
      return numeric(asObj(snap.values?.[owner])?.updatedAt) || 0;
    } catch {
      return 0;
    }
  }
  function mapPost(aweme) {
    const id = str(aweme?.aweme_id);
    if (!id) return void 0;
    const author = asObj(aweme.author) || {};
    const created = (numeric(aweme.create_time) || 0) * 1e3;
    let media;
    const images = arr(aweme.images).map(asObj).filter(Boolean);
    if (images.length) {
      media = images.map((img, i) => ({
        id: `${id}-img-${i}`,
        type: "image",
        url: firstUrl(img.label_large) || firstUrl(img.origin_cover) || firstUrl(img.url_list) || "",
        previewUrl: firstUrl(img.label_large) || firstUrl(img.origin_cover),
        width: numeric(img.width),
        height: numeric(img.height)
      })).filter((m) => m.url);
    } else {
      const video = asObj(aweme.video) || {};
      const cover = firstUrl(video.cover) || firstUrl(video.origin_cover) || firstUrl(video.dynamic_cover);
      const bitRates = arr(video.bit_rate).map(asObj).filter(Boolean).sort((a, b) => (numeric(b?.bit_rate) || 0) - (numeric(a?.bit_rate) || 0));
      let play = firstUrl(bitRates.find((b) => str(b?.format) === "mp4" || !b?.format)?.play_addr) || firstUrl(video.play_addr) || firstUrl(video.play_addr_h264);
      if (play) {
        media = [{
          id,
          type: "video",
          url: play,
          previewUrl: cover,
          width: numeric(video.width),
          height: numeric(video.height),
          durationMillis: numeric(video.duration),
          // 抖音视频 CDN 校验来源；不带 Referer/UA 时播放器会一直缓冲。
          customHeaders: { Referer: ORIGIN + "/", "User-Agent": UA }
        }];
      } else if (cover) media = [{ id, type: "image", url: cover, previewUrl: cover, width: numeric(video.width), height: numeric(video.height) }];
    }
    return {
      key: { id, host: HOST },
      author: mapProfile(author, true),
      createdAt: new Date(created || Date.now()).toISOString(),
      content: { format: "plain", value: str(aweme.desc) || "\uFF08\u65E0\u6B63\u6587\uFF09" },
      url: `${ORIGIN}/video/${id}`,
      media,
      repliesCount: numeric(aweme.statistics?.comment_count),
      favouritesCount: numeric(aweme.statistics?.digg_count),
      repostsCount: numeric(aweme.statistics?.share_count)
    };
  }
  function diagnosticPost(message) {
    const post = {
      key: { id: `diag-${Date.now()}`, host: HOST },
      author: { key: { id: "douyin-search-diagnostic", host: HOST }, handle: "douyin", displayName: "\u6296\u97F3\u641C\u7D22\u8BCA\u65AD" },
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      content: { format: "plain", value: message.slice(0, 1200) },
      url: `${ORIGIN}/`
    };
    return { items: [{ type: "post", post }], endReached: true };
  }
  async function fetchAuthorPosts(user, cookies) {
    const data = await apiGet("/aweme/v1/web/aweme/post/", { sec_user_id: user.secUid, max_cursor: 0, count: PER_AUTHOR_COUNT, locate_query: "false" }, cookies);
    return arr(data.aweme_list).map(mapPost).filter((p) => Boolean(p));
  }
  async function readPostCache() {
    const out = {};
    if (!flare.storage?.open) return out;
    try {
      const snap = await flare.storage.open(CACHE_STORE).read();
      for (const [key, value] of Object.entries(snap.values || {})) {
        if (!key.startsWith(CACHE_PREFIX)) continue;
        const entry = asObj(value);
        if (!entry) continue;
        out[key.slice(CACHE_PREFIX.length)] = {
          posts: arr(entry.posts).map(asObj).filter(Boolean),
          fetchedAt: numeric(entry.fetchedAt) || 0
        };
      }
    } catch {
    }
    return out;
  }
  async function writePostCache(update, gone) {
    if (!flare.storage?.open) return;
    if (!Object.keys(update).length && !gone.length) return;
    try {
      const set = {};
      for (const [sec, entry] of Object.entries(update)) set[CACHE_PREFIX + sec] = entry;
      const remove = gone.map((sec) => CACHE_PREFIX + sec);
      await flare.storage.open(CACHE_STORE).write(remove.length ? { set, remove } : { set });
    } catch {
    }
  }
  function sortPostsDesc(posts) {
    return posts.slice().sort((a, b) => {
      const diff = Date.parse(b.createdAt) - Date.parse(a.createdAt);
      if (diff !== 0) return diff;
      return a.key.id < b.key.id ? 1 : a.key.id > b.key.id ? -1 : 0;
    });
  }
  function mergeCachedPosts(users, cache) {
    const posts = [];
    const seen = /* @__PURE__ */ new Set();
    for (const user of users) {
      const entry = cache[user.secUid];
      if (!entry) continue;
      for (const post of entry.posts) {
        if (!post?.key?.id || seen.has(post.key.id)) continue;
        seen.add(post.key.id);
        posts.push(post);
      }
    }
    return sortPostsDesc(posts);
  }
  async function refreshPostPool(users, cookies) {
    const cache = await readPostCache();
    const followed = new Set(users.map((u) => u.secUid));
    const gone = Object.keys(cache).filter((sec) => !followed.has(sec));
    for (const sec of gone) delete cache[sec];
    const ordered = users.slice().sort((a, b) => (cache[a.secUid]?.fetchedAt || 0) - (cache[b.secUid]?.fetchedAt || 0));
    const picked = ordered.slice(0, MAX_FETCH_PER_REFRESH);
    const update = {};
    for (let i = 0; i < picked.length; i += FETCH_CONCURRENCY) {
      if (Date.now() - (callStartedAt || Date.now()) > REFRESH_DEADLINE_MS) break;
      const chunk = picked.slice(i, i + FETCH_CONCURRENCY);
      const results = await Promise.all(chunk.map(async (user) => {
        try {
          return { user, posts: await fetchAuthorPosts(user, cookies) };
        } catch {
          return { user, posts: void 0 };
        }
      }));
      for (const r of results) {
        if (!r.posts) continue;
        const entry = { posts: r.posts, fetchedAt: Date.now() };
        cache[r.user.secUid] = entry;
        update[r.user.secUid] = entry;
      }
    }
    await writePostCache(update, gone);
    return mergeCachedPosts(users, cache);
  }
  async function readRefreshMark(owner) {
    if (!flare.storage?.open) return 0;
    try {
      const snap = await flare.storage.open(CACHE_STORE).read();
      return numeric(asObj(snap.values?.["meta:" + owner])?.at) || 0;
    } catch {
      return 0;
    }
  }
  async function writeRefreshMark(owner) {
    if (!flare.storage?.open) return;
    try {
      await flare.storage.open(CACHE_STORE).write({ set: { ["meta:" + owner]: { at: Date.now() } } });
    } catch {
    }
  }
  function pageFromPool(all, page) {
    let rest = all;
    if (page.direction === "older") {
      const cursor = String(page.cursor || "");
      const m = /^ts:(-?\d+):(.+)$/.exec(cursor);
      if (!m) return { items: [], endReached: true };
      const ts = Number(m[1]);
      const id = m[2];
      rest = all.filter((p) => {
        const t = Date.parse(p.createdAt);
        return t < ts || t === ts && p.key.id < id;
      });
    }
    const limit = Math.max(1, Math.min(page.limit || 30, 200));
    const slice = rest.slice(0, limit);
    const hasMore = rest.length > slice.length;
    const last = slice[slice.length - 1];
    return {
      items: slice.map((post) => ({ type: "post", post })),
      olderCursor: hasMore && last ? `ts:${Date.parse(last.createdAt)}:${last.key.id}` : void 0,
      endReached: !hasMore
    };
  }
  async function fetchFollowFeedPage(cursor, cookies, context) {
    try {
      const data = await apiGet("/aweme/v1/web/follow/feed/", {
        cursor,
        level: 1,
        count: 20,
        pull_type: 0,
        aweme_ids: "",
        room_ids: "",
        webcast_sdk_version: 170400,
        webcast_version_code: 170400
      }, cookies, context, ORIGIN + "/follow");
      if (data.status_code !== void 0 && numeric(data.status_code) !== 0) return void 0;
      const awemes = arr(data.data).map((entry) => asObj(entry)?.aweme).filter(Boolean);
      const source = awemes.length ? awemes : arr(data.aweme_list);
      const posts = source.map(mapPost).filter((p) => Boolean(p));
      if (!posts.length) return void 0;
      const next = str(data.cursor ?? data.max_cursor ?? "");
      const moreRaw = data.has_more;
      const more = moreRaw === true || (numeric(moreRaw) || 0) !== 0;
      const hasMore = more && Boolean(next) && next !== cursor;
      return {
        items: posts.map((post) => ({ type: "post", post })),
        olderCursor: hasMore ? `ff:${next}` : void 0,
        endReached: !hasMore
      };
    } catch {
      return void 0;
    }
  }
  var poolMemo;
  async function timelinePage(page, context) {
    callStartedAt = Date.now();
    const owner = context.accountId || "local";
    const cookies = (await readSession(context)).cookies;
    const rawCursor = String(page.cursor || "");
    let users = await readFollowing(owner);
    if (page.direction === "refresh") {
      const mark = await readRefreshMark(owner);
      const throttled = Boolean(mark) && Date.now() - mark < REFRESH_MIN_INTERVAL_MS;
      if (!throttled) {
        const ff = await fetchFollowFeedPage("", cookies, context);
        await writeRefreshMark(owner).catch(() => void 0);
        if (ff) return ff;
      } else {
        const cached2 = mergeCachedPosts(users, await readPostCache());
        if (cached2.length) return pageFromPool(cached2, page);
      }
    } else if (rawCursor.startsWith("ff:")) {
      const ff = await fetchFollowFeedPage(rawCursor.slice(3), cookies, context);
      if (ff) return ff;
    }
    const stale = await readFollowingUpdatedAt(owner);
    if (!users.length || !stale || Date.now() - stale > 6 * 3600 * 1e3) {
      try {
        const profile = await profileSelf(cookies, context);
        if (profile) {
          const secUid = String((profile.url || "").split("/user/")[1] || "");
          if (secUid) {
            const fresh = await fetchFollowing(cookies, secUid, profile.key.id);
            if (fresh.users.length) {
              users = fresh.users;
              await saveFollowing(owner, users, fresh.complete ? Date.now() : 0).catch(() => void 0);
            }
          }
        }
      } catch {
      }
    }
    if (!users.length) return { items: [], endReached: true };
    let all;
    if (page.direction === "older") {
      if (poolMemo && poolMemo.owner === owner) {
        all = poolMemo.posts;
      } else {
        all = mergeCachedPosts(users, await readPostCache());
        poolMemo = { owner, at: Date.now(), posts: all };
      }
    } else {
      all = await refreshPostPool(users, cookies);
      poolMemo = { owner, at: Date.now(), posts: all };
    }
    return pageFromPool(all, page);
  }
  async function fetchOtherProfile(secUid, cookies, context) {
    try {
      const data = await apiGet("/aweme/v1/web/user/profile/other/", { sec_user_id: secUid, source: "channel_pc_web" }, cookies, context);
      const user = asObj(data.user) || asObj(data);
      if (!user || !(user.sec_uid || user.uid || user.id_str)) return void 0;
      return mapProfile(user, true);
    } catch {
      return void 0;
    }
  }
  async function cachedFollowingProfile(identifier, context) {
    const users = await readFollowing(context.accountId || "local");
    const hit = users.find((u) => u.id === identifier || u.secUid === identifier || u.name === identifier);
    if (!hit) return void 0;
    return {
      key: { id: hit.secUid, host: HOST },
      handle: hit.secUid || hit.id,
      displayName: hit.name || "\u6296\u97F3\u7528\u6237",
      avatarUrl: hit.avatar,
      url: `${ORIGIN}/user/${hit.secUid}`
    };
  }
  async function resolveProfile(identifier, context) {
    const cookies = (await readSession(context)).cookies;
    let profile = await fetchOtherProfile(identifier, cookies, context);
    if (!profile) profile = await cachedFollowingProfile(identifier, context);
    if (!profile) profile = await fetchOtherProfile(identifier, cookies);
    if (!profile) {
      const self = await profileSelf(cookies, context).catch(() => void 0);
      if (self && (self.key.id === identifier || self.handle === identifier)) profile = self;
    }
    if (!profile) fail("NotFound", "error.userNotFound", "\u6296\u97F3\u7528\u6237\u4E0D\u5B58\u5728\u6216\u6682\u65F6\u65E0\u6CD5\u8BBF\u95EE");
    return profile;
  }
  async function profileTimelinePage(request, context) {
    const cookies = (await readSession(context)).cookies;
    const cursor = request.page.direction === "refresh" ? 0 : parseInt(request.page.cursor || "0", 10) || 0;
    const data = await apiGet("/aweme/v1/web/aweme/post/", {
      sec_user_id: request.profile.id,
      max_cursor: cursor,
      count: 18,
      locate_query: "false"
    }, cookies, context);
    const posts = arr(data.aweme_list).map(mapPost).filter((p) => Boolean(p));
    const more = data.has_more === 1 && numeric(data.max_cursor) !== void 0 && numeric(data.max_cursor) !== cursor;
    return {
      items: posts.map((post) => ({ type: "post", post })),
      olderCursor: more ? String(data.max_cursor) : void 0,
      endReached: !more
    };
  }
  function mapComment(awemeId, raw, parentId) {
    const c = asObj(raw);
    if (!c) return void 0;
    const cid = str(c.cid || c.comment_id);
    if (!cid) return void 0;
    const user = asObj(c.user) || {};
    const avatar = firstUrl(user.avatar_thumb) || firstUrl(user.avatar_larger) || firstUrl(user.avatar_medium);
    const authorId = str(user.sec_uid || user.uid || user.unique_id);
    const created = (numeric(c.create_time) || 0) * 1e3;
    return {
      key: { id: `${awemeId}-c${cid}`, host: HOST },
      author: authorId ? {
        key: { id: str(user.sec_uid) || authorId, host: HOST },
        handle: str(user.unique_id || user.sec_uid || authorId),
        displayName: str(user.nickname || "\u6296\u97F3\u7528\u6237"),
        avatarUrl: avatar,
        url: user.sec_uid ? `${ORIGIN}/user/${str(user.sec_uid)}` : void 0
      } : void 0,
      createdAt: new Date(created || Date.now()).toISOString(),
      content: { format: "plain", value: str(c.text) || "\uFF08\u65E0\u5185\u5BB9\uFF09" },
      replyTo: { id: parentId || awemeId, host: HOST }
    };
  }
  async function fetchComments(awemeId, cursor, cookies, context) {
    try {
      const data = await apiGet("/aweme/v1/web/comment/list/", {
        aweme_id: awemeId,
        cursor: cursor || "0",
        count: 20,
        item_type: 0,
        cut_version: 1,
        rc_total: 0
      }, cookies, context);
      const list = arr(data.comments);
      const items = [];
      for (const raw of list) {
        const root = mapComment(awemeId, raw);
        if (root) items.push(root);
        const rootId = str(asObj(raw)?.cid);
        for (const sub of arr(asObj(raw)?.reply_comment)) {
          const reply = mapComment(awemeId, sub, `${awemeId}-c${rootId}`);
          if (reply) items.push(reply);
        }
      }
      const next = str(data.cursor);
      const hasMore = data.has_more === 1 && Boolean(next) && next !== cursor && items.length > 0;
      return { items, cursor: next, hasMore, total: numeric(data.total ?? asObj(list[0])?.reply_comment_total) };
    } catch {
      return { items: [], cursor: "", hasMore: false };
    }
  }
  async function postDetailPage(id, context) {
    const cookies = (await readSession(context)).cookies;
    const data = await apiGet("/aweme/v1/web/aweme/detail/", { aweme_id: id }, cookies, context);
    const aweme = asObj(data.aweme_detail) || asObj(data.aweme);
    const post = aweme ? mapPost(aweme) : void 0;
    if (!post) fail("NotFound", "error.postNotFound", "\u6296\u97F3\u4F5C\u54C1\u4E0D\u5B58\u5728\u6216\u6682\u65F6\u65E0\u6CD5\u8BBF\u95EE");
    let preview;
    if ((numeric(aweme?.statistics?.comment_count) || 0) > 0) {
      const comments = await fetchComments(id, "", cookies, context);
      if (comments.items.length) {
        preview = { items: comments.items.slice(0, 8), totalCount: numeric(aweme?.statistics?.comment_count) || comments.items.length };
      }
    }
    return { post, presentation: preview ? { replyPreview: preview } : void 0 };
  }
  async function postContextPage(id, page, context) {
    const cookies = (await readSession(context)).cookies;
    const cursor = page.direction === "refresh" ? "0" : str(page.cursor) || "0";
    const result = await fetchComments(id, cursor, cookies, context);
    return {
      items: result.items.map((post) => ({ type: "post", post })),
      olderCursor: result.hasMore ? result.cursor : void 0,
      endReached: !result.hasMore
    };
  }
  async function relationState(key, context) {
    const users = await readFollowing(context.accountId || "local");
    return { profileKey: key, following: users.some((u) => u.id === key.id || u.secUid === key.id) };
  }
  async function relationMutate(request, context) {
    const key = request.key;
    if (request.action !== "Follow" && request.action !== "Unfollow") fail("Unsupported", "error.unsupported", "\u6682\u4E0D\u652F\u6301\u8BE5\u64CD\u4F5C");
    const owner = context.accountId || "local";
    const users = await readFollowing(owner);
    const exists = users.some((u) => u.id === key.id || u.secUid === key.id);
    if (request.action === "Follow") {
      if (!exists) await saveFollowing(owner, [...users, { id: key.id, secUid: key.id, name: key.id }], Date.now()).catch(() => void 0);
    } else if (exists) {
      await saveFollowing(owner, users.filter((u) => u.id !== key.id && u.secUid !== key.id), Date.now()).catch(() => void 0);
    }
    return { type: "updatedRelation", relation: { profileKey: key, following: request.action === "Follow" } };
  }
  function collectSearchPosts(data) {
    const root = asObj(data) || {};
    const layers = [root];
    for (const extra of [asObj(root.data), asObj(asObj(root.data)?.data)]) if (extra) layers.push(extra);
    const raw = [];
    const pushEntry = (item) => {
      const obj = asObj(item);
      if (!obj) return;
      const direct = asObj(obj.aweme_info) || asObj(obj.aweme) || (str(obj.aweme_id) ? obj : void 0);
      if (direct) raw.push(direct);
      for (const a of arr(obj.aweme_list)) if (asObj(a)) raw.push(a);
      const mix = asObj(obj.aweme_mix_info);
      if (mix) {
        for (const a of arr(mix.mix_items)) if (asObj(a)) raw.push(a);
      }
      for (const sub of arr(obj.sub_card_list)) {
        const aweme = asObj(asObj(asObj(sub)?.card_info)?.aweme_info);
        if (aweme) raw.push(aweme);
      }
    };
    for (const layer of layers) {
      for (const list of [layer.data, layer.aweme_list, layer.items]) {
        if (!Array.isArray(list)) continue;
        for (const item of list) pushEntry(item);
      }
    }
    const seen = /* @__PURE__ */ new Set();
    const posts = [];
    for (const item of raw) {
      const post = mapPost(item);
      if (!post || seen.has(post.key.id)) continue;
      seen.add(post.key.id);
      posts.push(post);
    }
    return posts;
  }
  function collectSearchUsers(data) {
    const root = asObj(data) || {};
    const raw = [];
    const take = (item) => {
      const o = asObj(item);
      if (!o) return;
      const u = asObj(o.user_info) || asObj(o.user) || (str(o.uid) || str(o.sec_uid) ? o : void 0);
      if (u) raw.push(u);
      for (const sub of arr(o.user_list)) take(sub);
    };
    take(root);
    for (const layer of [asObj(root.data), asObj(asObj(root.data)?.data)]) {
      if (layer) {
        take(layer);
        for (const list of [layer.user_list, layer.data, layer.items]) for (const it of arr(list)) take(it);
      }
    }
    for (const it of arr(root.data)) {
      const o = asObj(it) || {};
      for (const sub of arr(o.user_list)) take(sub);
      for (const sub of arr(o.sub_card_list)) take(sub);
      if (o.user_info) take(o);
    }
    const seen = /* @__PURE__ */ new Set();
    const users = [];
    for (const u of raw) {
      const mapped = mapProfile(u, true);
      if (!mapped.key.id || seen.has(mapped.key.id)) continue;
      seen.add(mapped.key.id);
      users.push(mapped);
    }
    return users;
  }
  function readSearchNil(data) {
    const nil = asObj(asObj(data?.search_nil_info)) || {};
    return { type: str(nil.search_nil_type), item: str(nil.search_nil_item) };
  }
  function searchDiagLine(path, data, nil) {
    const extra = asObj(data.extra) || {};
    return `${path} code=${str(data.status_code)} msg=${str(data.status_msg || data.message)} nil=${nil.type || "-"}/${nil.item || "-"} cursor=${str(data.cursor)} has_more=${str(data.has_more)} logid=${str(extra.logid) || "-"} aweme_list=${arr(data.aweme_list).length} data=${arr(data.data).length} user_list=${arr(data.user_list).length} keys=${Object.keys(data).join(",")} extra=${JSON.stringify(extra).slice(0, 160)}`;
  }
  var SEARCH_VERIFY_HINT = "\u6296\u97F3\u641C\u7D22\u88AB\u98CE\u63A7\u9A8C\u8BC1\u62E6\u622A\uFF08verify_check\uFF09\uFF1A\u63A5\u53E3\u8FD4\u56DE 200 \u4F46\u7ED3\u679C\u88AB\u6E05\u7A7A\u3002\u8BF7\u7528\u767B\u5F55\u8BE5\u8D26\u53F7\u7684\u6D4F\u89C8\u5668\uFF08\u6216\u624B\u673A\u6296\u97F3/\u7F51\u9875\u7248 www.douyin.com\uFF09\u641C\u7D22\u4E00\u6B21\u5E76\u5B8C\u6210\u5F39\u51FA\u7684\u9A8C\u8BC1\uFF0C\u7B49\u51E0\u5206\u949F\u540E\u518D\u56DE\u6765\u91CD\u8BD5\uFF0C\u671F\u95F4\u4E0D\u8981\u8FDE\u7EED\u641C\u7D22\u3002";
  var SEARCH_LOGIN_HINT = "\u6296\u97F3\u641C\u7D22\u4E0D\u8BA4\u53EF\u5F53\u524D\u767B\u5F55\u6001\uFF08need_login / 2483\uFF09\uFF1A\u8BF7\u91CD\u65B0\u767B\u5F55\u8BE5\u6296\u97F3\u8D26\u53F7\u540E\u518D\u641C\u7D22\u3002";
  function searchCookieSummary(cookies) {
    return `Cookie\u6570=${cookies.length}\uFF0C\u542BmsToken=${cookieValue(cookies, "msToken").length}\uFF0C\u542Bs_v_web_id=${cookieValue(cookies, "s_v_web_id") ? "\u662F" : "\u5426"}\uFF0C\u542BUIFID=${cookieValue(cookies, "UIFID") ? "\u662F" : "\u5426"}\uFF0C\u542BUIFID_TEMP=${cookieValue(cookies, "UIFID_TEMP") ? "\u662F" : "\u5426"}\uFF0Cnames=${cookies.map((c) => c.name).join(",")}\u3002`;
  }
  async function searchPage(request, context) {
    const cookies = (await readSession(context)).cookies;
    const keyword = str(request.query).trim();
    if (!keyword) return { items: [], endReached: true };
    if (!cookies.length) return diagnosticPost("\u6296\u97F3\u641C\u7D22\u672A\u8BFB\u53D6\u5230\u767B\u5F55 Cookie\uFF0C\u8BF7\u5728\u641C\u7D22\u9875\u9009\u62E9\u5DF2\u767B\u5F55\u7684\u6296\u97F3\u8D26\u53F7\u3002");
    const rawCursor = request.page.direction === "refresh" ? "" : str(request.page.cursor);
    const [cursorText, searchIdRaw] = rawCursor.split("|");
    const offset = Math.max(0, parseInt(cursorText || "0", 10) || 0);
    const searchId = str(searchIdRaw);
    const msInfo = await ensureSessionMsToken(cookies, context);
    let searchCookies = msInfo.cookies;
    const usersTab = request.tabId === "users";
    const searchBase = ORIGIN + "/search/" + encodeURIComponent(keyword);
    const referer = usersTab ? searchBase + "?type=user" : searchBase;
    const refererVideo = searchBase + "?type=video";
    const first = offset === 0;
    const diag = [];
    const state = { blocked: "" };
    const webid = await ensureWebid(cookies, context);
    const ui = pickUifid(cookies);
    diag.push(`env bfp=${browserFpKey(cookies)} webid=${webid ? "yes" : "no"} uifid=${ui ? `${ui.name}(${ui.value.length})` : "no"} verifyFp=${cookieValue(cookies, "s_v_web_id") ? "yes" : "no"} webSign=${ui ? "yes" : "no"} msToken=${msInfo.src}(${msInfo.token.length}) cookies=${cookies.length}\u2192${searchCookies.length} ua=Chrome/${UA_VERSION}`);
    const noteNil = (data, nil) => {
      if (nil.type === "verify_check" || nil.item === "verify_check") state.blocked = "verify";
      else if (numeric(data.status_code) === 2483 || nil.type === "need_login") state.blocked = "login";
    };
    const nextCursorOf = (data) => {
      const nextRaw = numeric(data.cursor);
      const next = nextRaw !== void 0 && nextRaw > offset ? nextRaw : offset + 15;
      const more = (data.has_more === 1 || data.has_more === true) && next > offset;
      const sid = str(asObj(data.extra)?.logid) || searchId || str(asObj(data.log_pb)?.impr_id);
      return { olderCursor: more ? `${next}|${sid}` : void 0, endReached: !more };
    };
    const generalParams = {
      search_channel: "aweme_general",
      enable_history: first ? 1 : 0,
      keyword,
      search_source: "normal_search",
      query_correct_type: 1,
      is_filter_search: 0,
      from_group_id: "",
      offset,
      count: 15,
      need_filter_settings: first ? 1 : 0,
      list_type: "single",
      ...searchId ? { search_id: searchId } : {}
    };
    const callGeneral = async () => {
      state.blocked = "";
      try {
        const data = await apiGet("/aweme/v1/web/general/search/single/", generalParams, searchCookies, context, referer);
        const nil = readSearchNil(data);
        diag.push(searchDiagLine("/aweme/v1/web/general/search/single/", data, nil));
        noteNil(data, nil);
        return data;
      } catch (e) {
        diag.push(`/aweme/v1/web/general/search/single/ error=${String(e).slice(0, 200)}`);
        return void 0;
      }
    };
    if (usersTab) {
      let sawAnything = false;
      const generalData2 = await callGeneral();
      if (generalData2) {
        sawAnything = true;
        const users = collectSearchUsers(generalData2);
        if (users.length) return { items: users, ...nextCursorOf(generalData2) };
      }
      if (state.blocked === "") {
        const params = {
          search_channel: "aweme_user_web",
          enable_history: 1,
          keyword,
          search_source: "normal_search",
          query_correct_type: 1,
          is_filter_search: 0,
          from_group_id: "",
          disable_rs: 0,
          offset,
          count: 12,
          need_filter_settings: 1,
          list_type: "single",
          pc_search_top_1_params: '{"enable_ai_search_top_1":1}',
          ...searchId ? { search_id: searchId } : {}
        };
        try {
          const data = await apiGet("/aweme/v1/web/discover/search/", params, searchCookies, context, referer);
          sawAnything = true;
          const nil = readSearchNil(data);
          diag.push(searchDiagLine("/aweme/v1/web/discover/search/", data, nil));
          noteNil(data, nil);
          const users = collectSearchUsers(data);
          if (users.length) return { items: users, ...nextCursorOf(data) };
        } catch (e) {
          diag.push(`/aweme/v1/web/discover/search/ error=${String(e).slice(0, 200)}`);
        }
      }
      const head2 = state.blocked === "verify" ? SEARCH_VERIFY_HINT : state.blocked === "login" ? SEARCH_LOGIN_HINT : sawAnything ? "\u6296\u97F3\u7528\u6237\u641C\u7D22\u65E0\u7ED3\u679C" : "\u6296\u97F3\u7528\u6237\u641C\u7D22\u8BF7\u6C42\u5931\u8D25";
      return diagnosticPost(head2 + searchCookieSummary(searchCookies) + "\n" + diag.join("\n"));
    }
    const generalData = await callGeneral();
    if (generalData) {
      const posts = collectSearchPosts(generalData);
      if (posts.length) {
        return { items: posts.map((post) => ({ type: "post", post })), ...nextCursorOf(generalData) };
      }
    }
    if (state.blocked === "") {
      try {
        const params = {
          search_channel: "aweme_video_web",
          enable_history: 1,
          keyword,
          search_source: "normal_search",
          query_correct_type: 1,
          is_filter_search: 0,
          from_group_id: "",
          disable_rs: 0,
          offset,
          count: 20,
          need_filter_settings: 1,
          list_type: "single",
          pc_search_top_1_params: '{"enable_ai_search_top_1":1}',
          ...searchId ? { search_id: searchId } : {}
        };
        const data = await apiGet("/aweme/v1/web/search/item/", params, searchCookies, context, refererVideo);
        const nil = readSearchNil(data);
        diag.push(searchDiagLine("/aweme/v1/web/search/item/", data, nil));
        noteNil(data, nil);
        const posts = collectSearchPosts(data);
        if (posts.length) {
          return { items: posts.map((post) => ({ type: "post", post })), ...nextCursorOf(data) };
        }
      } catch (e) {
        diag.push(`/aweme/v1/web/search/item/ error=${String(e).slice(0, 200)}`);
      }
    }
    const head = state.blocked === "verify" ? SEARCH_VERIFY_HINT : state.blocked === "login" ? SEARCH_LOGIN_HINT : "\u6296\u97F3\u89C6\u9891\u641C\u7D22\u65E0\u7ED3\u679C";
    return diagnosticPost(head + searchCookieSummary(searchCookies) + "\n" + diag.join("\n"));
  }
  defineFlareSocialPlugin({
    login: {
      browser: {
        begin: guarded(() => ({ type: "webCookie", startUrl: ORIGIN + "/" })),
        check: guarded(async (request, context) => {
          const pending = asObj(request.pendingPayload) || {};
          try {
            const probe = context.origin + "/";
            const rawCookies = request.cookies.cookies.filter((c) => c.value && (c.sourceUrl === probe || c.sourceUrl.startsWith(context.origin)));
            const cookies = rawCookies.map(({ name, value }) => ({ name, value }));
            if (!cookieValue(cookies, "sessionid") && !cookieValue(cookies, "sessionid_ss")) return { type: "pending" };
            let profile = asObj(pending.profile) ? pending.profile : void 0;
            let waitSince = numeric(pending.waitSince) ?? 0;
            if (!profile) {
              profile = await profileSelf(cookies, context);
              if (!profile) return { type: "pending" };
              waitSince = Date.now();
            }
            const hasJsCookies = !!cookieValue(cookies, "s_v_web_id") && !!cookieValue(cookies, "UIFID");
            if (!hasJsCookies && Date.now() - waitSince < LOGIN_COOKIE_WAIT_MS) {
              return { type: "pending", pendingPayload: { waitSince, profile } };
            }
            return {
              type: "success",
              value: {
                accountId: profile.key.id,
                origin: context.origin,
                credential: { cookies: sanitizeCookies(cookies) },
                profile,
                capabilities: CAPABILITIES
              }
            };
          } catch (e) {
            const fails = (numeric(pending.fails) || 0) + 1;
            const message = str(e?.message || e).slice(0, 160) || "\u672A\u77E5\u9519\u8BEF";
            if (fails >= 3) fail("Remote", "error.login", `\u6296\u97F3\u767B\u5F55\u68C0\u67E5\u5931\u8D25\uFF08\u7B2C${fails}\u6B21\uFF09\uFF1A${message}`);
            return { type: "pending", pendingPayload: { ...pending, fails, lastErr: message } };
          }
        })
      }
    },
    capabilities: {
      accountCapabilities: { negotiate: guarded(() => ({ capabilities: CAPABILITIES })) },
      timeline: { page: guarded(({ page }, context) => timelinePage(page, context)) },
      profile: {
        byId: guarded((request, context) => resolveProfile(request.key.id, context)),
        byHandle: guarded((request, context) => resolveProfile(request.handle, context)),
        timeline: guarded((request, context) => profileTimelinePage(request, context))
      },
      post: {
        detail: guarded((request, context) => postDetailPage(request.key.id, context)),
        context: guarded((request, context) => postContextPage(request.key.id, request.page, context))
      },
      relation: {
        state: guarded((request, context) => relationState(request.key, context)),
        mutate: guarded((request, context) => relationMutate(request, context))
      },
      search: {
        searchPage: guarded((request, context) => searchPage(request, context))
      }
    }
  });
})();

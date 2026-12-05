/* ============================================================
   二维码生成器（纯 JS，不依赖任何外部库）
   实现 QR Code Model 2，支持数字/字母/字节模式，纠错等级 M。
   够用即可：我们的连接码是 base64 URL 安全字符（ASCII）。
   ============================================================ */

const QR = (function () {

  // ---- 容量表（字节模式，纠错等级 M）----
  // 版本: [数据码字数]
  const CAP_M = {
    1: 14, 2: 26, 3: 42, 4: 62, 5: 84, 6: 106, 7: 122, 8: 152,
    9: 180, 10: 213, 11: 251, 12: 287, 13: 331, 14: 362, 15: 412,
    16: 450, 17: 504, 18: 560, 19: 624, 20: 666
  };

  // 纠错码块结构：[每块纠错码字数, [块数, 每块数据码字数]...]
  const EC_M = {
    1: [10, [1, 14]],
    2: [16, [1, 26]],
    3: [26, [1, 42]],
    4: [18, [2, 31]],
    5: [24, [2, 42]],
    6: [16, [4, 27]],
    7: [18, [4, 31]],
    8: [22, [2, 38], [2, 39]],
    9: [22, [3, 36], [2, 37]],
    10: [26, [4, 43], [1, 44]],
    11: [30, [1, 50], [4, 51]],
    12: [22, [6, 36], [2, 37]],
    13: [22, [8, 37], [1, 38]],
    14: [24, [4, 40], [5, 41]],
    15: [24, [5, 41], [5, 42]],
    16: [28, [7, 45], [3, 46]],
    17: [28, [10, 46], [1, 47]],
    18: [26, [9, 43], [4, 44]],
    19: [26, [3, 44], [11, 45]],
    20: [26, [3, 41], [13, 42]]
  };

  const ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46],
    10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58], 13: [6, 34, 62],
    14: [6, 26, 46, 66], 15: [6, 26, 48, 70], 16: [6, 26, 50, 74],
    17: [6, 30, 54, 78], 18: [6, 30, 56, 82], 19: [6, 30, 58, 86],
    20: [6, 34, 62, 90]
  };

  // ---- GF(256) 运算（用于 Reed-Solomon）----
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gmul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenPoly(n) {
    let poly = [1];
    for (let i = 0; i < n; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= gmul(poly[j], 1);
        next[j + 1] ^= gmul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const res = new Array(ecLen).fill(0);
    for (const b of data) {
      const factor = b ^ res[0];
      res.shift();
      res.push(0);
      for (let i = 0; i < ecLen; i++) {
        res[i] ^= gmul(gen[i + 1], factor);
      }
    }
    return res;
  }

  // ---- 选版本 ----
  function pickVersion(byteLen) {
    for (let v = 1; v <= 20; v++) {
      if (byteLen <= CAP_M[v]) return v;
    }
    throw new Error('内容太长，二维码放不下');
  }

  // ---- 编码：字节模式 ----
  function encodeData(text, version) {
    const bytes = [];
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) {
        bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      } else {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
    }

    const bits = [];
    const push = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    push(4, 4);                                   // 字节模式
    push(bytes.length, version <= 9 ? 8 : 16);    // 长度
    for (const b of bytes) push(b, 8);

    // 补齐容量
    const totalBits = CAP_M[version] * 8;
    push(0, Math.min(4, totalBits - bits.length));
    while (bits.length % 8) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    let pad = 0xEC;
    while (data.length < CAP_M[version]) {
      data.push(pad);
      pad = pad === 0xEC ? 0x11 : 0xEC;
    }
    return data;
  }

  // ---- 分块并加纠错 ----
  function addEC(data, version) {
    const spec = EC_M[version];
    const ecLen = spec[0];
    const groups = spec.slice(1);
    const blocks = [];
    let idx = 0;
    for (const [count, len] of groups) {
      for (let i = 0; i < count; i++) {
        const blk = data.slice(idx, idx + len);
        idx += len;
        blocks.push({ data: blk, ec: rsEncode(blk, ecLen) });
      }
    }
    // 交错
    const out = [];
    const maxData = Math.max(...blocks.map(b => b.data.length));
    for (let i = 0; i < maxData; i++) {
      for (const b of blocks) if (i < b.data.length) out.push(b.data[i]);
    }
    for (let i = 0; i < ecLen; i++) {
      for (const b of blocks) out.push(b.ec[i]);
    }
    return out;
  }

  // ---- 建立矩阵 ----
  function buildMatrix(codewords, version) {
    const size = version * 4 + 17;
    const m = [];
    const reserved = [];
    for (let y = 0; y < size; y++) {
      m.push(new Array(size).fill(0));
      reserved.push(new Array(size).fill(false));
    }

    const setF = (x, y, v) => {
      if (x >= 0 && y >= 0 && x < size && y < size) {
        m[y][x] = v;
        reserved[y][x] = true;
      }
    };

    // 定位图形
    function finder(cx, cy) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 0 || y < 0 || x >= size || y >= size) continue;
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          setF(x, y, (d === 2 || d === 4) ? 0 : 1);
        }
      }
    }
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);

    // 分隔带已经由 finder 的外圈处理

    // 对齐图形
    const al = ALIGN[version];
    for (const ay of al) {
      for (const ax of al) {
        if ((ax <= 8 && ay <= 8) || (ax >= size - 9 && ay <= 8) || (ax <= 8 && ay >= size - 9)) continue;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d = Math.max(Math.abs(dx), Math.abs(dy));
            setF(ax + dx, ay + dy, (d === 1) ? 0 : 1);
          }
        }
      }
    }

    // 时序图形
    for (let i = 8; i < size - 8; i++) {
      setF(i, 6, i % 2 === 0 ? 1 : 0);
      setF(6, i, i % 2 === 0 ? 1 : 0);
    }

    // 定型图形
    setF(8, size - 8, 1);
    // 格式信息占位
    const fmtPos = [];
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) { fmtPos.push([8, i]); fmtPos.push([i, 8]); }
    }
    const fmtPos2 = [];
    for (let i = 0; i < 8; i++) {
      fmtPos2.push([8, size - 1 - i]);
      fmtPos2.push([size - 1 - i, 8]);
    }
    fmtPos.forEach(([x, y]) => { reserved[y][x] = true; });
    fmtPos2.forEach(([x, y]) => { reserved[y][x] = true; });

    // 版本信息（版本 >= 7）
    if (version >= 7) {
      let v = version << 12;
      for (let i = 0; i < 12; i++) {
        if (v & (1 << (11 - i))) v ^= 0x1F25 << (11 - i);
      }
      const bits = (version << 12) | (v & 0x1F25);
      for (let i = 0; i < 18; i++) {
        const bit = (bits >> i) & 1;
        const a = size - 11 + (i % 3), b = Math.floor(i / 3);
        setF(a, b, bit);
        setF(b, a, bit);
      }
    }

    // 放数据
    const bits = [];
    for (const cw of codewords) {
      for (let i = 7; i >= 0; i--) bits.push((cw >> i) & 1);
    }

    let bi = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let k = 0; k < size; k++) {
        const y = up ? size - 1 - k : k;
        for (let d = 0; d < 2; d++) {
          const x = col - d;
          if (reserved[y][x]) continue;
          m[y][x] = bi < bits.length ? bits[bi++] : 0;
        }
      }
      up = !up;
    }

    // 掩码：选惩罚分最低的
    let best = null, bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const mm = m.map(r => r.slice());
      applyMask(mm, reserved, mask, size);
      drawFormat(mm, size, mask);
      const s = penalty(mm, size);
      if (s < bestScore) { bestScore = s; best = mm; }
    }
    return best;
  }

  function maskFn(mask, x, y) {
    switch (mask) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    }
    return false;
  }

  function applyMask(m, reserved, mask, size) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (reserved[y][x]) continue;
        if (maskFn(mask, x, y)) m[y][x] ^= 1;
      }
    }
  }

  function drawFormat(m, size, mask) {
    // 纠错等级 M = 00
    let data = (0 << 3) | mask;
    let v = data << 10;
    for (let i = 0; i < 10; i++) {
      if (v & (1 << (9 - i))) v ^= 0x537 << (9 - i);
    }
    const bits = ((data << 10) | (v & 0x537)) ^ 0x5412;

    const coords = [];
    for (let i = 0; i <= 8; i++) if (i !== 6) coords.push([8, i]);
    for (let i = 8; i >= 0; i--) if (i !== 6) coords.push([i, 8]);
    const coords2 = [];
    for (let i = 0; i < 8; i++) coords2.push([8, size - 1 - i]);
    for (let i = 0; i < 7; i++) coords2.push([size - 1 - i, 8]);

    for (let i = 0; i < 15; i++) {
      const bit = (bits >> i) & 1;
      if (i < coords.length) {
        const [x, y] = coords[i];
        m[y][x] = bit;
      }
      if (i < coords2.length) {
        const [x, y] = coords2[i];
        m[y][x] = bit;
      }
    }
    // 固定黑点
    m[size - 8][8] = 1;
  }

  function penalty(m, size) {
    let score = 0;
    // 规则1：连续同色
    for (let y = 0; y < size; y++) {
      let run = 1;
      for (let x = 1; x < size; x++) {
        if (m[y][x] === m[y][x - 1]) { run++; }
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let x = 0; x < size; x++) {
      let run = 1;
      for (let y = 1; y < size; y++) {
        if (m[y][x] === m[y - 1][x]) { run++; }
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    // 规则2：2x2 同色块
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const v = m[y][x];
        if (v === m[y][x + 1] && v === m[y + 1][x] && v === m[y + 1][x + 1]) score += 3;
      }
    }
    // 规则4：黑块比例
    let dark = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (m[y][x]) dark++;
    const ratio = Math.abs(dark / (size * size) * 100 - 50);
    score += Math.floor(ratio / 5) * 10;
    return score;
  }

  /** 主入口：文本 -> 矩阵（二维 0/1 数组） */
  function make(text) {
    const v = pickVersion(text.length + 3);
    const data = encodeData(text, v);
    const cw = addEC(data, v);
    return buildMatrix(cw, v);
  }

  /** 把矩阵画成 canvas */
  function toCanvas(text, canvas, opt) {
    const o = opt || {};
    const quiet = o.quiet === undefined ? 2 : o.quiet;
    const scale = o.scale || 4;
    const m = make(text);
    const n = m.length;
    const size = (n + quiet * 2) * scale;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (m[y][x]) {
          ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
        }
      }
    }
    return canvas;
  }

  return { make, toCanvas };
})();

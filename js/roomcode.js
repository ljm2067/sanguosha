/* ============================================================
   三国杀 网页版 —— 房间号解析
   与 APK 的 RoomCode 完全一致：Crockford Base32，10 位，含 IP + 端口。
   这样在网页上直接填 7K2M4-Q9XP3 就能连，不用敲 IP。
   ============================================================ */

const RoomCode = {
  ALPHABET: '0123456789ABCDEFGHJKMNPQRSTVWXYZ',

  /**
   * 房间号 -> ws 地址
   * 输入 7K2M4-Q9XP3，返回 ws://192.168.1.5:9529
   * 解析失败返回 null
   */
  toWsUrl(code) {
    if (!code) return null;
    let s = String(code).toUpperCase().replace(/[-\s]/g, '');
    let acc = '';
    for (let i = 0; i < s.length; i++) {
      let c = s.charAt(i);
      let idx = this.ALPHABET.indexOf(c);
      if (idx < 0) {
        // 常见误读：I/L → 1，O → 0
        if (c === 'I' || c === 'L') idx = 1;
        else if (c === 'O') idx = 0;
        else return null;
      }
      acc += this.ALPHABET.charAt(idx);
    }
    if (acc.length !== 10) return null;

    // 10 个字符 × 5 位 = 50 位，先还原成一个数
    let v = 0;
    for (let i = 0; i < 10; i++) {
      v = v * 32 + this.ALPHABET.indexOf(acc.charAt(i));
    }
    // 编码时左移了 2 位补齐，这里右移回去
    v = Math.floor(v / 4);

    const port = v % 65536;
    const ipv = Math.floor(v / 65536);
    const ip = [
      (ipv >>> 24) & 0xFF,
      (ipv >>> 16) & 0xFF,
      (ipv >>> 8) & 0xFF,
      ipv & 0xFF
    ].join('.');

    if (ip === '0.0.0.0' || port <= 0) return null;
    return 'ws://' + ip + ':' + port;
  },

  /** 判断输入像不像房间号（10 位字母数字） */
  looksLikeCode(s) {
    if (!s) return false;
    const t = String(s).toUpperCase().replace(/[-\s]/g, '');
    return t.length === 10 && /^[0-9A-Z]+$/.test(t);
  }
};

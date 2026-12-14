// L’Unanimithé — prononciation approchée des mots chinois (pinyin) et japonais (rōmaji),
// en syllabes lisibles par un francophone (« dān cóng » → « dane tsong ») ou un anglophone (« dahn tsoong »).
(function () {
  var INI = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w', ''];
  var FIN = ['iang', 'iong', 'uang', 'ueng', 'ang', 'eng', 'ing', 'ong', 'ian', 'iao', 'uai', 'uan', 'van', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'er', 'in', 'ia', 'ie', 'iu', 'ua', 'uo', 'ui', 'un', 'ue', 've', 'vn', 'a', 'o', 'e', 'i', 'u', 'v'];
  // syllabes réellement possibles (évite de lire « kabuse » comme du chinois par hasard trop souvent)
  var BAD = /^(b|p|m|f)(ui|un|uo|ua|uan|uang|uai|ong|iong|ue|ve)$|^f(i|ia|iao|ie|in|ing|iu|ian|iang)$|^(d|t|n|l)(uang|uai)$|^(g|k|h)(i|ia|ie|in|ing|iu|ian|iang|iao|iong|v|ve)$|^(j|q|x)(a|o|e|ai|ei|ao|ou|an|en|ang|eng|ong|ua|uo|ui|uai|uang|er)$|^(zh|ch|sh|r|z|c|s)(ia|ie|in|ing|iu|ian|iang|iao|iong|v|ve)$|^(y)(i?a?ng?|e|ao|ou|an|in|ing|ong|u|ue|uan|un|i|a|o|ang)$/;
  function valid(ini, fin) {
    if (ini === 'y') return /^(a|o|e|ai|ao|ou|an|in|ang|ing|ong|u|ue|uan|un|i|e|ang)$/.test(fin) || fin === 'i';
    if (ini === 'w') return /^(u|a|o|ai|ei|an|en|ang|eng)$/.test(fin);
    if (ini === '') return /^(a|o|e|ai|ei|ao|ou|an|en|ang|eng|er)$/.test(fin);
    if (fin === 'er' || fin === 'van' || fin === 'vn' || fin === 'ueng') return false;
    if (/^(zh|ch|sh|r|z|c|s)$/.test(ini) && /^(ia|ie|in|ing|iu|ian|iang|iao|iong|v|ve)$/.test(fin)) return false;
    if (/^(j|q|x)$/.test(ini) && !/^(i|ia|ie|iao|iu|ian|in|iang|ing|iong|u|ue|uan|un)$/.test(fin)) return false;
    if (/^(g|k|h)$/.test(ini) && /^(i|ia|ie|in|ing|iu|ian|iang|iao|iong|v|ve)$/.test(fin)) return false;
    if (/^(b|p|m|f)$/.test(ini) && /^(ui|un|uo|ua|uan|uang|uai|ong|iong|ue|ve|ia|iu|iang)$/.test(fin) && !(ini === 'm' && fin === 'iu')) return false;
    if (ini === 'f' && /^(i|iao|ie|in|ing|ian)$/.test(fin)) return false;
    if (/^(d|t|n|l)$/.test(ini) && /^(uang|uai|un)$/.test(fin) && !(ini !== 'n' && fin === 'un')) return false;
    return true;
  }
  var TONE = { 'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4', 'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4', 'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4', 'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4', 'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4', 'ǖ': 'v1', 'ǘ': 'v2', 'ǚ': 'v3', 'ǜ': 'v4', 'ü': 'v0' };
  // découpe un mot pinyin (« longjing », « tiě ») en syllabes {ini, fin, tone}
  function zhWord(w) {
    var tones = [], plain = '';
    for (var i = 0; i < w.length; i++) { var t = TONE[w[i]]; if (t) { plain += t[0]; tones.push([plain.length - 1, +t[1]]); } else plain += w[i]; }
    plain = plain.toLowerCase();
    if (!/^[a-zv]+$/.test(plain)) return null;
    var best = null;
    (function go(pos, acc) {
      if (best) return;
      if (pos === plain.length) { best = acc; return; }
      for (var a = 0; a < INI.length; a++) {
        var ini = INI[a]; if (plain.substr(pos, ini.length) !== ini) continue;
        for (var b = 0; b < FIN.length; b++) {
          var fin = FIN[b]; if (plain.substr(pos + ini.length, fin.length) !== fin) continue;
          if (!valid(ini, fin)) continue;
          var end = pos + ini.length + fin.length;
          // une syllabe suivante ne commence pas par une voyelle (sauf apostrophe), sinon « xian » ≠ « xi-an »
          if (end < plain.length && /[aeiouv]/.test(plain[end]) ) continue;
          if (end < plain.length && /^(n|g)/.test(plain[end]) && /n$/.test(fin) === false && false) continue;
          go(end, acc.concat([{ ini: ini, fin: fin, s: pos, e: end }]));
          if (best) return;
        }
      }
    })(0, []);
    if (!best) return null;
    best.forEach(function (sy) { sy.tone = 0; tones.forEach(function (t) { if (t[0] >= sy.s && t[0] < sy.e) sy.tone = t[1]; }); });
    return best;
  }
  var ZH = {
    fr: { ini: { b: 'b', p: 'p', m: 'm', f: 'f', d: 'd', t: 't', n: 'n', l: 'l', g: 'g', k: 'k', h: 'h', j: 'dj', q: 'tch', x: 'ch', zh: 'dj', ch: 'tch', sh: 'ch', r: 'r', z: 'dz', c: 'ts', s: 's', y: '', w: '', '': '' },
      fin: { a: 'a', o: 'o', e: 'e', ai: 'aï', ei: 'eï', ao: 'ao', ou: 'o', an: 'ane', en: 'eune', ang: 'ang', eng: 'eung', ong: 'ong', er: 'eur', i: 'i', ia: 'ia', ie: 'iè', iao: 'iao', iu: 'io', ian: 'iène', in: 'ine', iang: 'iang', ing: 'ing', iong: 'iong', u: 'ou', ua: 'oua', uo: 'ouo', uai: 'ouaï', ui: 'oueï', uan: 'ouane', un: 'ouen', uang: 'ouang', v: 'u', ve: 'uè', ue: 'uè' },
      iz: 'eu', ir: 'eu', ujq: { u: 'u', uan: 'uène', un: 'une', ue: 'uè' }, y: { i: 'i', a: 'ia', e: 'iè', ao: 'iao', ou: 'io', an: 'iène', in: 'ine', ang: 'iang', ing: 'ing', ong: 'iong', u: 'u', ue: 'uè', uan: 'uène', un: 'une', o: 'io' }, w: { u: 'ou', a: 'oua', o: 'ouo', ai: 'ouaï', ei: 'oueï', an: 'ouane', en: 'ouène', ang: 'ouang', eng: 'oueung' },
      gi: 'gu' },
    en: { ini: { b: 'b', p: 'p', m: 'm', f: 'f', d: 'd', t: 't', n: 'n', l: 'l', g: 'g', k: 'k', h: 'h', j: 'j', q: 'ch', x: 'sh', zh: 'j', ch: 'ch', sh: 'sh', r: 'r', z: 'dz', c: 'ts', s: 's', y: '', w: '', '': '' },
      fin: { a: 'ah', o: 'aw', e: 'uh', ai: 'eye', ei: 'ay', ao: 'ow', ou: 'oh', an: 'ahn', en: 'un', ang: 'ahng', eng: 'ung', ong: 'oong', er: 'ar', i: 'ee', ia: 'yah', ie: 'yeh', iao: 'yow', iu: 'yoh', ian: 'yen', in: 'een', iang: 'yahng', ing: 'eeng', iong: 'yoong', u: 'oo', ua: 'wah', uo: 'waw', uai: 'why', ui: 'way', uan: 'wahn', un: 'wun', uang: 'wahng', v: 'ew', ve: 'yweh', ue: 'yweh' },
      iz: 'uh', ir: 'r', ujq: { u: 'ew', uan: 'yuen', un: 'yoon', ue: 'yweh' }, y: { i: 'yee', a: 'yah', e: 'yeh', ao: 'yow', ou: 'yoh', an: 'yen', in: 'yin', ang: 'yahng', ing: 'ying', ong: 'yoong', u: 'yew', ue: 'yweh', uan: 'yuen', un: 'yoon', o: 'yaw' }, w: { u: 'woo', a: 'wah', o: 'waw', ai: 'why', ei: 'way', an: 'wahn', en: 'wun', ang: 'wahng', eng: 'wung' } }
  };
  function zhSyl(sy, L) {
    var M = ZH[L], ini = sy.ini, fin = sy.fin;
    if (ini === 'y') return M.y[fin] || fin;
    if (ini === 'w') return M.w[fin] || fin;
    var I = M.ini[ini], F;
    if (fin === 'i' && /^(z|c|s)$/.test(ini)) F = M.iz;
    else if (fin === 'i' && /^(zh|ch|sh|r)$/.test(ini)) F = M.ir;
    else if (/^(j|q|x)$/.test(ini) && M.ujq[fin]) F = M.ujq[fin];
    else F = M.fin[fin] || fin;
    if (L === 'fr' && ini === 'g' && /^[eiéèy]/.test(F)) I = 'gu';
    if (L === 'en' && fin === 'ai' && ini) F = 'ye';
    return I + F;
  }
  // texte pinyin (« Feng Huang Dan Cong », « dān cóng ») → { txt, tones } ; null si ce n'est pas du pinyin
  function zh(str, L) {
    var words = String(str || '').replace(/\(.*?\)/g, ' ').replace(/[’'\-\/·,]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    var out = [], tones = [];
    for (var i = 0; i < words.length; i++) {
      if (/^\d+$/.test(words[i])) { out.push(words[i]); continue; }
      if (/^[A-Z]{2,}$/.test(words[i])) return null;
      var sy = zhWord(words[i]); if (!sy) return null;
      out.push(sy.map(function (s) { return zhSyl(s, L); }).join('-'));
      sy.forEach(function (s) { tones.push(s.tone); });
    }
    return { txt: out.join(' '), tones: tones };
  }
  // rōmaji (« Gyokuro », « kabuse », « ōishita ») → syllabes
  var JA_V = { fr: { a: 'a', i: 'i', u: 'ou', e: 'é', o: 'o', 'ā': 'â', 'ī': 'î', 'ū': 'oû', 'ē': 'ê', 'ō': 'ô' }, en: { a: 'ah', i: 'ee', u: 'oo', e: 'eh', o: 'oh', 'ā': 'aah', 'ī': 'ee', 'ū': 'oo', 'ē': 'eh', 'ō': 'oh' } };
  function jaWord(w, L) {
    w = w.toLowerCase().replace(/ou(?=[^aeiou]|$)/g, 'ō').replace(/oo/g, 'ō').replace(/uu/g, 'ū').replace(/ei(?=[^aeiou]|$)/g, 'ē');
    var V = JA_V[L], out = [], i = 0;
    var C = ['tsu', 'shi', 'chi', 'sh', 'ch', 'ts', 'ky', 'gy', 'ny', 'hy', 'by', 'py', 'my', 'ry', 'j', 'k', 'g', 's', 'z', 't', 'd', 'n', 'h', 'b', 'p', 'm', 'y', 'r', 'w', 'f'];
    while (i < w.length) {
      var ch = w[i];
      if (V[ch]) { out.push(V[ch]); i++; continue; }
      if (ch === 'n' && (i + 1 >= w.length || !/[aeiouyāīūēō]/.test(w[i + 1]))) { if (out.length) out[out.length - 1] += (L === 'fr' ? 'n' : 'n'); else out.push('n'); i++; continue; }
      if (ch === 't' && w.substr(i + 1, 2) === 'ch') { if (out.length) out[out.length - 1] += 't'; i++; continue; }
      if (ch === w[i + 1] && /[kstpcg]/.test(ch)) { if (out.length) out[out.length - 1] += (L === 'fr' && ch === 'c' ? 't' : ch === 'c' ? 't' : ch); i++; continue; }
      var c = null; for (var k = 0; k < C.length; k++) if (w.substr(i, C[k].length) === C[k]) { c = C[k]; break; }
      if (!c) return null;
      var rest = c === 'shi' || c === 'chi' || c === 'tsu' ? '' : null; var v;
      if (rest === '') { v = c.slice(-1); c = c.slice(0, -1); i += c.length + 1; }
      else { v = w[i + c.length]; if (!V[v]) return null; i += c.length + 1; }
      var cons;
      if (L === 'fr') cons = { sh: 'ch', ch: 'tch', j: 'dj', ts: 'ts', ky: 'ky', gy: 'gy', ny: 'ny', hy: 'hy', by: 'by', py: 'py', my: 'my', ry: 'ry', y: 'y', w: 'w', f: 'f', g: /[eiéêî]/.test(V[v][0]) ? 'gu' : 'g', s: 's', z: 'z' }[c] || c;
      else cons = { sh: 'sh', ch: 'ch', j: 'j', ts: 'ts', ky: 'ky', gy: 'gy', ny: 'ny', hy: 'hy', by: 'by', py: 'py', my: 'my', ry: 'ry', y: 'y', w: 'w', f: 'f' }[c] || c;
      out.push(cons + V[v]);
    }
    // a + i → une seule syllabe (« mai » de genmaicha)
    for (var q = out.length - 1; q > 0; q--) if (out[q] === V.i && /(a|ah)$/.test(out[q - 1])) { out[q - 1] = L === 'fr' ? out[q - 1] + 'ï' : out[q - 1].replace(/ah$/, out[q - 1].length > 2 ? 'y' : 'eye'); out.splice(q, 1); }
    if (L === 'fr') out = out.map(function (s) { return s.replace(/én$/, 'ène').replace(/an$/, 'ane').replace(/in$/, 'ine').replace(/on$/, 'onne').replace(/oun$/, 'oune'); });
    if (L === 'fr') out = out.map(function (s, j) { return j > 0 && /^s[aeiouéêâôîû]/.test(s) && /[aeiouéêâôîû]$/.test(out[j - 1]) ? 's' + s : s; });
    return out.join('-');
  }
  function ja(str, L) {
    var words = String(str || '').replace(/\(.*?\)/g, ' ').replace(/[’'\/·,]/g, ' ').trim().split(/[\s-]+/).filter(Boolean);
    if (!words.length) return null;
    var out = [];
    for (var i = 0; i < words.length; i++) { var r = jaWord(words[i], L); if (!r) return null; out.push(r); }
    return { txt: out.join(' ') };
  }
  window.MDT_PRON = { zh: zh, ja: ja };
})();

/* Finds the translatable text in one of our HTML pages, with its exact position in the source.
   Not a general HTML parser: it is written for the hand-made pages in /design.

   A "unit" is the smallest piece that reads as one phrase:
   - a run of text plus inline tags (em, strong, a, br…), e.g. "Every cloud.<br>One <em>clear</em> sky."
   - an element that holds only one inline child is entered, so <a><strong>X</strong><small>Y</small></a>
     gives two units, X and Y
   - SVG, script and style are never touched
   - attributes people read: alt, aria-label, placeholder, title, and content of description meta tags */

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const INLINE = new Set('a abbr b bdi br cite code data dfn em i kbd mark q s samp small span strong sub sup time u var wbr label'.split(' '));
const RAW = new Set(['script', 'style']);
const TEXT_ATTRS = ['alt', 'aria-label', 'placeholder', 'title'];
const META_TEXT = /^(description|og:title|og:description|twitter:title|twitter:description|apple-mobile-web-app-title)$/;

const TAG = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const hasWords = s => /[A-Za-z]/.test(s.replace(/<[^>]*>/g, '').replace(/&[a-z]+;|&#\d+;/g, ''));

export function parse(src) {
  const root = { tag: '#root', children: [], start: 0, innerStart: 0, innerEnd: src.length };
  const stack = [root];
  const attrs = [];
  let pos = 0, m;
  TAG.lastIndex = 0;
  const text = (a, b) => { if (b > a) stack[stack.length - 1].children.push({ tag: '#text', start: a, end: b }); };
  while ((m = TAG.exec(src))) {
    text(pos, m.index);
    pos = TAG.lastIndex;
    if (m[0].startsWith('<!--')) continue;
    const name = m[1].toLowerCase(), closing = m[0][1] === '/';
    if (closing) {
      // pop to the matching open tag (forgives unclosed <p>, <li> etc.)
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === name) {
          while (stack.length > i) { const el = stack.pop(); el.innerEnd = el === stack[i] ? m.index : m.index; el.end = pos; }
          break;
        }
      }
      continue;
    }
    const el = { tag: name, children: [], start: m.index, innerStart: pos, attrStr: m[2], attrOffset: m.index + 1 + m[1].length };
    stack[stack.length - 1].children.push(el);
    collectAttrs(el, attrs);
    if (VOID.has(name) || m[0].endsWith('/>')) { el.innerEnd = pos; el.end = pos; continue; }
    if (RAW.has(name)) {
      const close = src.toLowerCase().indexOf('</' + name, pos);
      el.innerEnd = close; el.end = src.indexOf('>', close) + 1; el.raw = true;
      TAG.lastIndex = pos = el.end;
      continue;
    }
    stack.push(el);
  }
  text(pos, src.length);
  return { root, attrs };
}

function collectAttrs(el, out) {
  const re = /([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let a, isMetaText = false;
  if (el.tag === 'meta') {
    const nm = /\b(?:name|property)\s*=\s*"([^"]*)"/.exec(el.attrStr);
    isMetaText = !!(nm && META_TEXT.test(nm[1]));
  }
  while ((a = re.exec(el.attrStr))) {
    const name = a[1].toLowerCase(), val = a[3] ?? a[4];
    const want = TEXT_ATTRS.includes(name) || (isMetaText && name === 'content');
    if (!want || !hasWords(val)) continue;
    const start = el.attrOffset + a.index + a[0].indexOf(a[2]) + 1;
    out.push({ kind: 'attr', name, start, end: start + val.length });
  }
}

const isSkip = n => n.tag === 'svg' || n.raw || n.tag === 'template';
const textOf = (src, n) => src.slice(n.start, n.end);

export function units(src) {
  const { root, attrs } = parse(src);
  const out = [];
  const walk = node => {
    let run = [];
    const flush = () => {
      if (!run.length) return;
      const r = run; run = [];
      // trim leading/trailing whitespace-only text and wordless elements
      const edge = n => n.tag === '#text' ? !textOf(src, n).trim() : !hasWords(textOf(src, n));
      while (r.length && edge(r[0])) r.shift();
      while (r.length && edge(r[r.length - 1])) r.pop();
      if (!r.some(n => hasWords(textOf(src, n)))) return;
      if (!r.length) return;
      if (r.length === 1 && r[0].tag !== '#text') { walk(r[0]); return; }
      // only elements with whitespace between (a row of links): each is its own unit
      if (r.every(n => n.tag !== '#text' || !hasWords(textOf(src, n)))) { r.forEach(n => n.tag !== '#text' && walk(n)); return; }
      let start = r[0].start, end = r[r.length - 1].end;
      const s = src.slice(start, end);
      const lead = s.length - s.trimStart().length, trail = s.length - s.trimEnd().length;
      out.push({ kind: 'text', start: start + lead, end: end - trail });
    };
    for (const c of node.children) {
      if (isSkip(c)) { flush(); continue; }
      if (c.tag === '#text' || (INLINE.has(c.tag) && !c.children.some(isBlockish))) {
        // an inline element that wraps an icon is split at the icon, like a button
        if (c.tag !== '#text' && c.children.some(isSkip)) { flush(); walk(c); continue; }
        run.push(c);
      } else { flush(); walk(c); }
    }
    flush();
  };
  const isBlockish = n => n.tag !== '#text' && !INLINE.has(n.tag) && !isSkip(n) ? true : (n.children || []).some(isBlockish);
  walk(root);
  return [...out, ...attrs].sort((a, b) => a.start - b.start);
}

export const norm = s => s.replace(/\s+/g, ' ').trim();

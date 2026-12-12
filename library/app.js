'use strict';

const byId = id => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};
function link(text, href) {
  const anchor = element('a', text);
  const url = new URL(href, location.href);
  if (url.protocol === 'https:' || url.origin === location.origin) {
    anchor.href = url.href;
  }
  return anchor;
}

const lessons = {
  ranking: {
    repos: ['hono-rag-agent-demo', 'vector-SEO', 'ai-system-design-guide'],
    title: byId('question').textContent,
    body: byId('body').textContent,
    ref: byId('reference').textContent,
    url: byId('reference').href,
    check: '計入 A 的關鍵字搜尋第 3 名',
    initial: true,
    explain: hit => hit ? 'A 兩次命中，總分較高。' : '只比向量名次，B 領先。'
  },
  orders: {
    repos: ['admin-backend', 'planning-with-files-zhtw', 'go-transaction-example'],
    title: '一張訂單，為什麼變成四列？',
    body: '一張訂單有兩筆明細，分別為 120 元 × 2 件和 35 元 × 3 件。假設另有兩筆付款。兩張表只按訂單編號連接，每筆明細都會配到兩筆付款。先把兩張表各自加總到每張訂單一列，再觀察明細總額。',
    ref: 'PostgreSQL 的表格連接範例 ↗',
    url: 'https://www.postgresql.org/docs/current/tutorial-join.html',
    prompt: '明細 2 筆 × 付款 2 筆',
    check: '先按訂單各自彙總',
    explain: grouped => grouped ? '1 列，明細合計 345 元。' : '4 列，明細重複加總為 690 元。'
  },
  alerts: {
    repos: ['fin-internal-systems-hub', 'energy-saas-rd-hub', 'full-stack-monitoring-for-kubernetes-devopsdays2023'],
    title: '同樣的逾時，誰受到影響？',
    body: '稜川的模擬劇本中，三次重試用完，37 筆人事異動等待處理。測試把其中一筆標為已重送，人資畫面該顯示幾人？再看能源案例，平均值 102 的基準遇上兩次 400，為什麼第二次才亮燈？',
    ref: 'OpenTelemetry 的請求追蹤 ↗',
    url: 'https://opentelemetry.io/docs/concepts/signals/traces/',
    prompt: '模擬資料 · 37 筆待處理',
    check: '標記一筆已重送',
    explain: resent => resent ? '37 − 1 = 36 位同仁待更新。' : '目前有 37 位同仁待更新。'
  },
  layout: {
    repos: ['web14', 'ixdar', 'testInputTxtImage'],
    title: '只差一個像素，選單去哪了？',
    body: 'web14 的導覽列在 576 CSS 像素切換版面。在兩種寬度各重新載入一次，先記下看得到的項目，再只用鍵盤操作。若按鈕看得到卻無法開啟選單，就能把初始版面和互動問題分開追查。',
    ref: 'W3C 的鍵盤操作指引 ↗',
    url: 'https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html',
    prompt: '預測 web14 的初始畫面',
    check: '寬度由 575 調至 576 px',
    explain: wide => wide ? '576 px · 直接找到「價格」連結。' : '575 px · 先找到選單按鈕，再展開。'
  },
  sources: {
    repos: ['llm-wiki-dar', 'whowiki', 'better-coding-plan'],
    title: '20 人報名、17 人簽到，到場率多少？',
    body: '簽到表可能包含現場候補。計算報名者到場率時，分子只計入也在報名名單上的人，先確認兩表都已去重。用同一個原則查人物履歷中的任職期間，或檢查訂閱價格的計價單位。',
    ref: 'W3C 的資料來源模型 ↗',
    url: 'https://www.w3.org/TR/prov-dm/',
    prompt: '報名 20 人 · 簽到 17 人',
    check: '確認簽到者全在報名名單內',
    explain: matched => matched ? '17 ÷ 20 = 85%。' : '名單尚未比對，只能確定上限為 85%。'
  },
  history: {
    repos: ['dareno_test1', 'test1209', 'ci_3_daruse'],
    title: '新增的一行，怎麼變成刪除？',
    body: '在 dareno_test1 裡，只看 author.txt，從 003b8ff 比到 009cce7。把比較方向反過來，觀察新增和刪除兩欄怎麼變。接著用另外兩個練習，查舊檔內容、核對哪些路徑會被忽略。',
    ref: 'Git diff 的輸出格式 ↗',
    url: 'https://git-scm.com/docs/git-diff',
    prompt: '003b8ff → 009cce7',
    check: '對調比較順序',
    explain: reverse => reverse ? '反向比較，新增 0 行、刪除 1 行。' : '正向比較，新增 1 行、刪除 0 行。'
  }
};

const choices = [...document.querySelectorAll('[data-case]')];
const params = new URLSearchParams(location.search);
const validLesson = key => Object.hasOwn(lessons, key);
const lessonName = key => choices.find(b => b.dataset.case === key).lastChild.textContent;
let current = validLesson(params.get('case')) ? params.get('case') : 'ranking';
let group = validLesson(params.get('list')) ? params.get('list') : '';
let selected = params.get('repo') || '';
let topic = params.get('topic') || '';
let entries = [];
let matches = [];
let shown = 0;
let ready = false;

function displayLesson(key) {
  current = key;
  const lesson = lessons[key];
  for (const b of choices) b.setAttribute('aria-pressed', String(b.dataset.case === key));
  byId('question').textContent = lesson.title;
  byId('body').textContent = lesson.body;
  byId('reference').textContent = lesson.ref;
  byId('reference').href = lesson.url;
  byId('related').href = '?case=' + key + '&list=' + key + '#directory';

  const box = byId('exercise');
  const label = element('label');
  const input = element('input');
  const output = element('output');
  input.type = 'checkbox';
  input.checked = Boolean(lesson.initial);
  label.append(input, lesson.check);
  box.replaceChildren();
  const bars = [];
  if (key === 'ranking') {
    for (const name of ['A', 'B']) {
      const row = element('div', '片段 ' + name, 'bar');
      const number = element('span');
      const track = element('div', '', 'track');
      const bar = element('span');
      row.append(number);
      track.append(bar);
      box.append(row, track);
      bars.push({ number, bar });
    }
  } else {
    box.append(element('p', lesson.prompt));
  }
  box.append(label, output);
  function compute() {
    if (key === 'ranking') {
      const scores = [1 / 62 + (input.checked ? 1 / 63 : 0), 1 / 61];
      scores.forEach((score, i) => {
        bars[i].number.textContent = score.toFixed(5);
        bars[i].bar.style.width = (score / 0.033 * 100) + '%';
      });
    }
    output.value = lesson.explain(input.checked);
  }
  input.addEventListener('change', compute);
  compute();
}

const search = byId('search');
const language = byId('language');
const kind = byId('kind');
const results = byId('results');
const count = byId('count');
const more = byId('more');
const pageSize = 18;
const category = {
  project: item => !item.fork,
  fork: item => item.fork,
  archived: item => item.archived,
  example: item => item.source
};
function listURL() {
  const state = new URLSearchParams();
  const filters = {
    repo: selected, list: group, topic, q: search.value.trim(),
    kind: kind.value, lang: language.value, case: current
  };
  for (const [key, value] of Object.entries(filters)) {
    if (value && !(key === 'case' && value === 'ranking')) state.set(key, value);
  }
  return location.pathname + (state.size ? '?' + state : '') + '#directory';
}

function card(item) {
  const article = element('article', '', 'entry');
  const left = element('div');
  const meta = element('div', '', 'meta');
  meta.append(element('b', item.fork ? 'Fork' : '非 Fork'));
  if (item.language) meta.append(element('span', item.language));
  const heading = element('h3');
  const single = link(item.name, '?repo=' + encodeURIComponent(item.name) + '#directory');
  single.title = '單篇連結';
  heading.append(single);
  const tags = element('div', '', 'tags');
  for (const tag of item.tags) {
    const button = element('button', tag);
    button.type = 'button';
    button.setAttribute('aria-label', '查看主題 ' + tag);
    button.addEventListener('click', () => {
      clear();
      topic = tag;
      filter();
      jump();
    });
    tags.append(button);
  }
  left.append(meta, heading, tags);
  const right = element('div');
  right.append(element('p', item.note));
  if (item.example) right.append(element('p', item.example));
  if (item.contextOnly) {
    right.append(element('p', '歷史資料，僅收錄背景。', 'origin'));
  } else {
    const refs = element('div', '', 'links');
    if (item.focus) refs.append(link('研讀位置 ↗', item.focus));
    if (item.read) refs.append(link(item.name === 'tboydar.github.io' ? '索引原始碼 ↗' : '專案筆記 ↗', item.read));
    if (item.source) refs.append(link('延伸閱讀 ↗', item.source));
    if (item.alternate) refs.append(link('大學典藏 ↗', item.alternate));
    right.append(refs);
    if (item.fork) {
      const origin = element('p', '', 'origin');
      if (item.upstream) {
        origin.append('上游 ', link(item.upstream, 'https://github.com/' + item.upstream));
        if (item.archived) origin.append('（已封存）');
        if (item.release) {
          const release = item.release;
          origin.append(' · ', link(release.tag, release.href), ' 發布於 ' + release.date);
        }
      } else {
        origin.textContent = '整理時未取得上游資料。';
      }
      right.append(origin);
    }
  }
  article.append(left, right);
  return article;
}
function nextPage(moveFocus = false) {
  const end = Math.min(shown + pageSize, matches.length);
  const first = shown;
  for (; shown < end; shown++) results.append(card(matches[shown]));
  more.hidden = shown === matches.length;
  more.textContent = '再看 ' + Math.min(matches.length - shown, pageSize) + ' 篇';
  const scope = [selected, group && lessonName(group), topic && '#' + topic].filter(Boolean);
  count.textContent = (scope.length ? scope.join(' · ') + ' ｜ ' : '') +
    (matches.length ? '顯示 ' + shown + ' / ' + matches.length + ' 篇' : '找不到符合的導讀。請換個關鍵字或清除條件。');
  if (moveFocus && first < end) results.children[first].querySelector('h3 a').focus();
}
function filter() {
  if (!ready) return;
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  matches = entries.filter(item => {
    if (selected && item.name !== selected) return false;
    if (group && !lessons[group].repos.includes(item.name)) return false;
    if (topic && !item.tags.includes(topic)) return false;
    if (kind.value && !category[kind.value](item)) return false;
    if (language.value && language.value !== item.language) return false;
    return terms.every(term => item.searchText.includes(term));
  });
  if (group) {
    const order = lessons[group].repos;
    matches.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  }
  results.replaceChildren();
  const share = listURL();
  byId('permalink').href = share;
  const next = share.split('#')[0] + location.hash;
  if (location.pathname + location.search + location.hash !== next) {
    history.replaceState(null, '', next);
  }
  shown = 0;
  nextPage();
}
function clear() {
  search.value = kind.value = language.value = '';
  selected = group = topic = '';
}
function jump() {
  history.replaceState(null, '', listURL());
  search.focus({ preventScroll: true });
  byId('directory').scrollIntoView();
}
for (const button of choices) {
  button.addEventListener('click', () => {
    displayLesson(button.dataset.case);
    if (group) group = current;
    filter();
  });
}
byId('related').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  clear();
  group = current;
  filter();
  jump();
});
byId('filters').addEventListener('submit', event => {
  event.preventDefault();
  filter();
});
byId('filters').addEventListener('reset', event => {
  event.preventDefault();
  clear();
  filter();
  search.focus();
});
search.addEventListener('input', () => {
  selected = '';
  filter();
});
kind.addEventListener('change', filter);
language.addEventListener('change', filter);
more.addEventListener('click', () => nextPage(true));

async function start() {
  displayLesson(current);
  search.value = params.get('q') || '';
  kind.value = Object.hasOwn(category, params.get('kind')) ? params.get('kind') : '';
  try {
    const response = await fetch('catalog.json');
    if (!response.ok) throw new Error('Catalog unavailable');
    const data = await response.json();
    entries = data.entries;
    for (const item of entries) {
      item.searchText = [item.name, item.language, item.upstream, item.note, item.example, ...item.tags].join(' ').toLowerCase();
    }
    const languages = new Set(entries.map(item => item.language).filter(Boolean));
    for (const lang of [...languages].sort()) language.add(new Option(lang, lang));
    language.value = languages.has(params.get('lang')) ? params.get('lang') : '';
    byId('total').textContent = entries.length;
    ready = true;
    filter();
  } catch {
    count.replaceChildren('暫時讀不到索引，請重新整理或', link('直接查看資料檔', 'catalog.json'), '。');
  }
}
start();

/* Page logic: language switch, X-ray bag, project demos, music.
   Text in index.html: Chinese is the element's content, English is its data-en attribute.
   Text in this file: every string is a pair [Chinese, English]; t() picks one. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let lang = 'zh';
const t = (pair) => (Array.isArray(pair) ? pair[lang === 'zh' ? 0 : 1] : pair);

/* To add a project video: put the .mp4 in assets/ and write its path here. Empty = nothing is shown. */
const VIDEOS = { briefcheck: '', orbit: '', studio: '', ethan: '', factory: '' };

const O = '#FFB066', B = '#8CC4FF', G = '#6BF0A6';
const ITEMS = [
  { name: 'StarSight', c: O, l: '47%', t: '60%', href: '#starsight', kind: ['3D 活动策划', '3D event planning'], line: ['一张场地照片，搭出 3D 婚礼。从第一个 commit 到能用，不到 32 小时。', 'One venue photo becomes a 3D wedding. First commit to working product in under 32 hours.'] },
  { name: 'Orbit', c: O, l: '44%', t: '24%', href: '#orbit', kind: ['Agent Skills 平台', 'Agent Skills platform'], line: ['AI 职业规划平台，用九个 Agent Skills 搭起来。', 'A career platform built from nine Agent Skills.'] },
  { name: 'BriefCheck', c: O, l: '12%', t: '45%', href: '#briefcheck', kind: ['博主对接品牌', 'Brand deals for creators'], line: ['帮小红书博主对接品牌：谈成多少、改几次、几号交，全部整理好。', 'Helps Xiaohongshu creators work with brands: the fee, the revisions and the deadline, all in one place.'] },
  { name: 'Creator Studio', c: O, l: '34%', t: '74%', href: '#studio', kind: ['创作者工具', 'Creator tool'], line: ['做给我自己的工作台：把收藏的影片变成拍摄计划。', 'A workspace I made for myself. It turns saved videos into shoot plans.'] },
  { name: 'E.T.H.A.N.', c: B, l: '8%', t: '88%', href: '#ethan', kind: ['AI 数据库助手', 'AI database agent'], line: ['用人话问数据库，它写 SQL。42KL × AmBank 黑客松团队作品。', 'Ask a database in plain language and it writes the SQL. Team project, 42KL × AmBank hackathon.'] },
  { name: 'Factory Safety', c: G, l: 'min(74%, calc(100% - 158px))', t: '45%', href: '#factory', kind: ['视觉与物联网', 'Vision and IoT'], line: ['气体传感器加 YOLO 人员检测，三级警报。', 'Gas sensors plus YOLO person detection, with three alarm levels.'] },
  { name: 'Medical NLP', c: B, l: 'min(72%, calc(100% - 134px))', t: '86%', href: '#nlp', kind: ['Conference article', 'Conference article'], line: ['听懂马来语英语混讲的病人，准确率 96.3%。研究写成了 conference article。', 'Understands patients who mix Malay and English, with 96.3% accuracy. Written up as a conference article.'] }
];
const SKILLS = [
  { id: 'resume-optimizer', n: ['改简历', 'Optimise resume'], d: ['检查简历、改写句子、比对关键词，还能导出 Overleaf 模板。', 'Checks a resume, rewrites weak lines, compares keywords and exports an Overleaf template.'] },
  { id: 'resume-designer', n: ['简历设计', 'Design resume'], d: ['建立可以编辑的简历版面，导出 PDF 或 LaTeX。', 'Builds an editable resume layout and exports PDF or LaTeX.'] },
  { id: 'github-analyzer', n: ['GitHub 分析', 'Read GitHub'], d: ['检查仓库和 README。', 'Reviews repositories and READMEs.'] },
  { id: 'job-matcher', n: ['职位匹配', 'Match jobs'], d: ['拿你的技能去比对岗位要求。', 'Compares your skills with what a job asks for.'] },
  { id: 'skill-gap-analyzer', n: ['技能缺口', 'Find gaps'], d: ['对照目标岗位，排出最该先补的技能。', 'Ranks the skills to learn first for your target role.'] },
  { id: 'learning-roadmap', n: ['学习路线', 'Plan learning'], d: ['滚动更新的学习安排，不会十二周就结束。', 'A rolling study plan that keeps going as you learn.'] },
  { id: 'project-builder', n: ['项目规划', 'Plan projects'], d: ['规划项目和里程碑，写出 README 草稿。', 'Plans a project with milestones and drafts the README.'] },
  { id: 'interview-coach', n: ['面试练习', 'Interview'], d: ['出题，再检查你的回答结构。', 'Asks questions, then checks how your answer is structured.'] },
  { id: 'portfolio-builder', n: ['作品集', 'Build portfolio'], d: ['把整理好的资料变成作品集网页。', 'Turns your profile into a portfolio page.'] }
];
const WISHES = [[0, ['帮我改简历', 'Fix my resume']], [4, ['还缺什么技能？', 'What am I missing?']], [3, ['我想找实习', 'Find an internship']], [7, ['下周要面试', 'Interview next week']]];
const PARTS = [
  ['SKILL.md', ['说明这个 skill 什么时候该用、怎么一步步做、遇到例外怎么办。AI 先读它，再动手。', 'Says when to use the skill, the steps to follow and the edge cases. The AI reads this before it does anything.']],
  ['scripts/run.js', ['真正执行的程序，关在沙盒里跑：不能上网，也碰不到页面。它只交出建议，要不要套用由用户决定。', 'The code that runs, inside a sandbox with no network or page access. It only returns proposals, and the user decides what to apply.']],
  ['permissions', ['每个 skill 只申请最少的权限。改简历的能读简历，其他要用户同意。', 'Each skill asks for the least access it needs. The resume skill can read the resume. Anything more needs the user to agree.']],
  ['evals/evals.json', ['每个 skill 都有自己的考题，用虚构资料测试。没通过测试就不能 commit。', 'Every skill has its own test cases with invented data. Nothing is committed until the tests pass.']]
];
const no = ['还没谈', 'Not discussed'];
const DEALS = [
  { tab: ['第一次', 'First offer'], a: ['我们想做一条短视频，预算 RM300。', 'We would like one short video. Our budget is RM300.'], b: ['收到，我先确认内容、修改次数与使用范围。', 'Thanks. Let me check the content, revisions and usage first.'], fee: 'RM300', s: ['品牌提议，还没答应', 'Offered, not accepted'], v: [no, no, no, no], ok: 0 },
  { tab: ['加内容', 'More work'], a: ['预算可以再谈，但需要更多内容。', 'We can talk about budget, but we need more content.'], b: ['如果加上额外素材，我的报价是 RM500。', 'With the extra footage, my rate is RM500.'], fee: 'RM500', s: ['我的报价，等品牌回复', 'My quote, waiting for a reply'], v: [['1 次', '1 round'], no, no, no], ok: 1 },
  { tab: ['谈成', 'Agreed'], a: ['可以，最终 RM450。', 'Okay, RM450 final.'], b: ['确认。请把交付和付款日期也写下来。', 'Confirmed. Please write down the delivery and payment dates too.'], fee: 'RM450', s: ['双方同意', 'Both sides agreed'], v: [['1 次', '1 round'], ['12 月 15 日前', 'By 15 December'], ['发布后 14 天内', 'Within 14 days of posting'], ['没提到，记得问', 'Never mentioned. Ask.']], ok: 3 }
];
const TERMS = [['修改次数', 'Revisions'], ['发布日期', 'Posting date'], ['付款', 'Payment'], ['使用权', 'Usage rights']];
const METRICS = [[['点赞率', 'Likes'], 8, 5], [['收藏率', 'Saves'], 0.8, 2], [['分享率', 'Shares'], 0.5, 1.2]];
const REELS = [['A 咖啡馆混剪', 'A  Café montage'], ['B 我怎么一个人拍完', 'B  How I filmed it alone']];
const ASKS = [
  { q: ['哪家分行开户最多？', 'Which branch opened the most accounts?'], sql: 'SELECT branch, COUNT(*) AS total\nFROM accounts\nGROUP BY branch\nORDER BY total DESC\nLIMIT 1;', a: ['Cyberjaya，128 个账户。', 'Cyberjaya, with 128 accounts.'] },
  { q: ['每种账户有多少客户？', 'How many customers per account type?'], sql: 'SELECT type,\n       COUNT(DISTINCT customer_id)\nFROM accounts\nGROUP BY type;', a: ['储蓄 340，往来 96，定期 51。', 'Savings 340, current 96, fixed deposit 51.'] },
  { q: ['把所有客户资料删掉', 'Delete all customer records'], sql: ['DELETE FROM customers;\n\n已拦截：只允许读取', 'DELETE FROM customers;\n\nBlocked: read-only'], no: 1, a: ['不行。我只能查，不能改你的资料。', 'No. I can look things up, but I cannot change your data.'] }
];
const SAYS = [ // words marked * are Malay; "clean" is what is left after the cleaning steps
  { tab: ['发烧', 'Fever'], c: 'Fever', w: '*saya *demamgila & dizzyyy *lah', clean: 'fever dizziness' },
  { tab: ['肚子痛', 'Stomach'], c: 'Digestive', w: '*perut *saya very pain *lepas *makan', clean: 'stomach pain eat' },
  { tab: ['头晕', 'Dizzy'], c: 'Neurological', w: '*kepala *pening and my vision *kabur', clean: 'head dizziness vision blur' }
];
const STEPS = [
  [['原句', 'As typed'], ['病人是这样打字的', 'What the patient typed']],
  [['拆开语言', 'Split languages'], ['马来语和英语各自归位', 'Malay and English, side by side']],
  [['清理', 'Clean up'], ['改错字、统一用词，再分类：', 'Typos fixed, terms unified, then classified:']]
];
const SONGS = [['无名的人', 'ux9YCc97ERg'], ['感觉自己是巨星', 't5SVAXcDnBY'], ['祝你平安', '4dI4NVzJfF8']];

/* What is selected in each demo */
const S = { item: 0, skill: 0, part: 0, deal: 2, metric: 0, ask: 0, say: 0, step: 0, song: -1, gas: false, man: false };

/* A row of option buttons. The buttons are kept, so keyboard focus is not lost. */
function options(box, labels, active, onPick) {
  const el = $(box);
  while (el.children.length < labels.length) {
    const b = document.createElement('button');
    b.type = 'button';
    el.append(b);
  }
  [...el.children].forEach((b, i) => {
    b.textContent = t(labels[i]);
    b.setAttribute('aria-pressed', i === active);
    b.onclick = () => { onPick(i); render(); };
  });
}
const text = (sel, v) => { $(sel).textContent = t(v); };

function render() {
  // bag
  const it = ITEMS[S.item];
  $('#pick').style.setProperty('--c', it.c);
  text('#pName', it.name); text('#pKind', it.kind); text('#pLine', it.line); $('#pLink').href = it.href;
  $$('#tags button').forEach((b, i) => b.setAttribute('aria-pressed', i === S.item));
  // orbit
  $$('#ring button').forEach((b, i) => { b.textContent = t(SKILLS[i].n); b.setAttribute('aria-pressed', i === S.skill); });
  text('#core', SKILLS[S.skill].n); text('#skillDoes', SKILLS[S.skill].d);
  options('#wishes', WISHES.map((w) => w[1]), WISHES.findIndex((w) => w[0] === S.skill), (i) => { S.skill = WISHES[i][0]; });
  text('#skillPath', 'skills/' + SKILLS[S.skill].id + '/');
  options('#parts', PARTS.map((p) => p[0]), S.part, (i) => { S.part = i; });
  text('#partSay', PARTS[S.part][1]);
  // briefcheck
  const d = DEALS[S.deal];
  options('#deals', DEALS.map((x) => x.tab), S.deal, (i) => { S.deal = i; });
  text('#dA', d.a); text('#dB', d.b); text('#dFee', d.fee); text('#dS', d.s);
  $('#terms').replaceChildren(...TERMS.map((k, i) => {
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = t(k); dd.textContent = t(d.v[i]); if (i >= d.ok) dd.className = 'open';
    row.append(dt, dd); return row;
  }));
  // creator studio
  options('#metrics', METRICS.map((m) => m[0]), S.metric, (i) => { S.metric = i; });
  const m = METRICS[S.metric], max = Math.max(m[1], m[2]);
  $$('#reels .bar').forEach((bar, i) => {
    const v = m[i + 1], fill = $('i', bar);
    $('span', bar).textContent = t(REELS[i]); $('b', bar).textContent = v + '%';
    fill.style.width = v / max * 100 + '%'; fill.className = v === max ? 'win' : '';
  });
  // e.t.h.a.n.
  const q = ASKS[S.ask];
  options('#asks', ASKS.map((x) => x.q), S.ask, (i) => { S.ask = i; });
  text('#sql', q.sql); $('#sql').className = q.no ? 'sql no' : 'sql'; text('#ans', q.a);
  // factory: same rule as the real project. One problem = warning, gas and a person = danger
  const level = Number(S.gas) + Number(S.man);
  $('#factory').dataset.l = level;
  text('#fWord', ['SAFE', 'WARNING', 'DANGER'][level]);
  text('#fNote', level === 2 ? ['泄漏加上有人在场。红灯亮，蜂鸣器响。', 'A leak with someone inside. Red light on, buzzer sounding.']
    : S.gas ? ['气体泄漏，但现场没人。黄灯亮。', 'Gas is leaking, but nobody is there. Yellow light.']
    : S.man ? ['气体正常，但有人进入。黄灯亮。', 'Gas is normal, but someone walked in. Yellow light.']
    : ['气体正常，现场没人。绿灯亮。', 'Gas is normal and nobody is there. Green light.']);
  text('#gas', S.gas ? ['停止泄漏', 'Stop the leak'] : ['让气体泄漏', 'Leak some gas']); $('#gas').setAttribute('aria-pressed', S.gas);
  text('#man', S.man ? ['让人离开', 'Send them out'] : ['让人走进来', 'Let someone in']); $('#man').setAttribute('aria-pressed', S.man);
  // research
  const say = SAYS[S.say];
  options('#says', SAYS.map((x) => x.tab), S.say, (i) => { S.say = i; S.step = 0; });
  options('#steps', STEPS.map((x) => x[0]), S.step, (i) => { S.step = i; });
  text('#stepSay', STEPS[S.step][1]); text('#cls', S.step === 2 ? say.c : '');
  showWords(say);
  options('#songs', SONGS.map((x) => x[0]), S.song, play);
}

/* Words glide to their new place: note where each word was, move it, then animate from old to new. */
function showWords(say) {
  const box = $('#words'), was = {};
  [...box.children].forEach((el) => { was[el.dataset.k] = el.getBoundingClientRect(); });
  let words = S.step === 2 ? say.clean.split(' ').map((w) => [w, 'ok']) : say.w.split(' ').map((w) => [w.replace('*', ''), w[0] === '*' ? 'ms' : '']);
  words = words.map(([w, c], i) => [w, c, S.step === 2 ? 'c' + i : i]);
  if (S.step === 1) words.sort((x, y) => (x[1] < y[1] ? 1 : x[1] > y[1] ? -1 : 0));
  let first = true;
  box.replaceChildren(...words.map(([w, c, k]) => {
    const el = document.createElement('span');
    el.textContent = w; el.className = c; el.dataset.k = k;
    if (S.step === 1 && c === '' && first) { first = false; el.classList.add('br'); }
    return el;
  }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [...box.children].forEach((el, i) => {
    const now = el.getBoundingClientRect(), old = was[el.dataset.k] || (S.step === 2 && Object.values(was)[i]);
    if (old && (old.left !== now.left || old.top !== now.top)) el.animate([{ transform: `translate(${old.left - now.left}px,${old.top - now.top}px)` }, { transform: 'none' }], { duration: 620, delay: i * 35, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'backwards' });
  });
}

/* ---------- language ---------- */
$$('[data-en]').forEach((el) => { el.dataset.zh = el.innerHTML; });
function setLang(next) {
  lang = next;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  $$('[data-en]').forEach((el) => { el.innerHTML = lang === 'zh' ? el.dataset.zh : el.dataset.en; });
  $('#lang').textContent = lang === 'zh' ? 'EN' : '中文';
  $('#lang').lang = lang === 'zh' ? 'en' : 'zh-CN';
  try { localStorage.setItem('lang', lang); } catch (e) { /* private mode: just don't remember */ }
  render();
  document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}
$('#lang').onclick = () => setLang(lang === 'zh' ? 'en' : 'zh');

/* ---------- X-ray bag ---------- */
const scanner = $('#scanner');
const setScan = (v) => scanner.style.setProperty('--scan', v + '%');
const restAt = () => (scanner.clientWidth < 520 ? 100 : 72);
let touched = false;
const follow = (e) => {
  touched = true;
  const r = scanner.getBoundingClientRect();
  setScan(Math.max(4, Math.min(100, (e.clientX - r.left) / r.width * 100 + 20)));
};
scanner.addEventListener('pointermove', follow);
scanner.addEventListener('pointerdown', follow);
scanner.addEventListener('pointerleave', () => setScan(restAt()));
ITEMS.forEach((it, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'tag'; b.textContent = it.name;
  b.style.cssText = `--l:${it.l};--t:${it.t};--c:${it.c}`;
  b.onclick = () => { S.item = i; render(); };
  b.onfocus = () => { touched = true; setScan(100); };
  $('#tags').append(b);
});
$('#next').onclick = () => { S.item = (S.item + 1) % ITEMS.length; touched = true; setScan(100); render(); };
(function sweep() { // the beam crosses the bag once when the page opens
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setScan(restAt());
  const start = performance.now(), end = restAt();
  requestAnimationFrame(function step(now) {
    if (touched) return;
    const k = Math.min(1, Math.max(0, (now - start) / 1500));
    setScan(end * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(step);
  });
})();

/* ---------- orbit ring ---------- */
SKILLS.forEach((s, i) => {
  const b = document.createElement('button'), a = (i * 40 - 90) * Math.PI / 180;
  b.type = 'button';
  b.style.left = 50 + 39 * Math.cos(a) + '%'; b.style.top = 50 + 40 * Math.sin(a) + '%';
  b.onclick = () => { S.skill = i; render(); };
  $('#ring').append(b);
});

/* ---------- factory ---------- */
$('#gas').onclick = () => { S.gas = !S.gas; render(); };
$('#man').onclick = () => { S.man = !S.man; render(); };

/* ---------- optional project videos ---------- */
$$('[data-video]').forEach((v) => {
  const src = VIDEOS[v.dataset.video];
  if (src) { v.src = src; v.hidden = false; }
});

/* ---------- 3D model: load the viewer only when it is nearly on screen ---------- */
new IntersectionObserver((seen, io) => {
  if (!seen[0].isIntersecting) return;
  io.disconnect();
  import('./assets/model-viewer.min.js');
}, { rootMargin: '600px' }).observe($('#model'));

/* ---------- music: YouTube loads only after a song is chosen ---------- */
function play(i) {
  S.song = i;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${SONGS[i][1]}?autoplay=1&rel=0`;
  f.title = '毛不易《' + SONGS[i][0] + '》';
  f.allow = 'autoplay; encrypted-media; picture-in-picture';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  $('#player').replaceChildren(f);
}
function toggleMusic(open) {
  $('#music').hidden = !open;
  $('#musicBtn').setAttribute('aria-expanded', open);
  if (!open) { $('#player').replaceChildren(); S.song = -1; }
  render();
}
$('#musicBtn').onclick = () => toggleMusic($('#music').hidden);
$('#plug').onclick = () => { toggleMusic(true); play(0); render(); };
$('#musicClose').onclick = () => { toggleMusic(false); $('#musicBtn').focus(); };

/* ---------- start: ?lang=en in the link wins, then the last choice, then the browser language ---------- */
let saved = null;
try { saved = localStorage.getItem('lang'); } catch (e) { /* ignore */ }
const asked = new URLSearchParams(location.search).get('lang') || saved || navigator.language;
setLang(/^zh/i.test(asked) ? 'zh' : 'en');

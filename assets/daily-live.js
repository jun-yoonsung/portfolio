// 페이지를 열 때 daily-projects 목록(README 표)을 직접 읽어 미니 프로젝트 목록을 최신으로 바꾼다.
// 읽지 못하거나 결과가 이상하면 미리 만들어 둔 목록을 그대로 둔다.
(function () {
  var lists = document.querySelectorAll('ul.daily[data-live]');
  if (!lists.length || !window.fetch) return;
  var SITE = 'https://jun-yoonsung.github.io/daily-projects/';
  var REPO = 'https://github.com/jun-yoonsung/daily-projects/tree/main/';
  var SOURCES = ['/daily-projects/README.md', 'https://raw.githubusercontent.com/jun-yoonsung/daily-projects/main/README.md'];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function parse(text) {
    var items = [];
    text.split('\n').forEach(function (line) {
      var m = line.match(/^\|\s*\[(\d{4}-\d{2}-\d{2})_([^\]]+)\]/);
      if (!m) return;
      var cells = line.trim().replace(/^\||\|$/g, '').split(' | ').map(function (c) { return c.trim(); });
      if (cells.length < 4) return;
      var folder = m[1] + '_' + m[2];
      var t = cells[1].replace(/[`*]/g, ''), i = t.indexOf(' — ');
      var web = /https?:\/\//.test(cells[5] || '');
      items.push({ date: m[1], name: i < 0 ? t : t.slice(0, i), detail: i < 0 ? '' : t.slice(i + 3),
                   status: cells[3], web: web, url: (web ? SITE : REPO) + folder + '/' });
    });
    return items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  function render(items, detail) {
    return items.map(function (d) {
      return '<li><time datetime="' + d.date + '">' + d.date.replace(/-/g, '.') + '</time><div><a href="' + esc(d.url) + '">' + esc(d.name) + '</a>'
        + (d.status.indexOf('완료') === 0 ? '' : ' <em>개발 중</em>')
        + (detail && d.detail ? '<p>' + esc(d.detail) + '</p>' : '')
        + '</div><span>' + (d.web ? '웹에서 열기' : '코드 보기') + '</span></li>';
    }).join('');
  }

  function apply(items) {
    lists.forEach(function (ul) {
      if (items.length < Number(ul.dataset.total || 0)) return;
      var limit = Number(ul.dataset.limit || 0);
      ul.innerHTML = render(limit ? items.slice(0, limit) : items, ul.dataset.detail === '1');
    });
    document.querySelectorAll('[data-daily-count]').forEach(function (el) { el.textContent = '전체 ' + items.length + '개 보기'; });
  }

  (function next(i) {
    if (i >= SOURCES.length) return;
    fetch(SOURCES[i], { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { var items = parse(t); if (!items.length) throw 0; apply(items); })
      .catch(function () { next(i + 1); });
  })(0);
})();

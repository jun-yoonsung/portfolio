"""projects.json을 읽어 index.html과 projects/*.html을 만든다. 실행: python3 build.py"""
import json, html, pathlib
R = pathlib.Path(__file__).parent
P = json.loads((R / "projects.json").read_text(encoding="utf-8"))
e = html.escape
DAILY = json.loads((R / "daily.json").read_text(encoding="utf-8")) if (R / "daily.json").exists() else []
if DAILY:
    next(p for p in P if p["id"] == "daily-projects")["facts"] = [[f"{len(DAILY)}개", f"{DAILY[0]['date'].replace('-', '.')} 기준"]]
YEARS = sorted({p["year"] for p in P}, reverse=True)
FEATURED = ["baseball-lab", "kbo-visualization", "housing-migration"]
STUDY = {
    2026: ["데이터 시각화 (Matplotlib, 분포·비교·관계·지리 시각화)", "빅데이터 분석 (Spark RDD, DataFrame, Spark SQL, MLlib, Structured Streaming)", ("Java 객체지향 프로그래밍 (과제 코드 보기)", "https://github.com/jun-yoonsung/portfolio/tree/main/code/java-2026"), "Python 기초", "스포츠데이터분석 과정 (회귀, 군집, 운동 부하, 자세 추정)", "모바일·게임 프로그래밍"],
    2025: ["딥러닝 (신경망, CNN, RNN, 생성 모델, 강화 학습)", "자연어처리 (텍스트 분류, 임베딩, 토픽 모델링, 트랜스포머, BERT, GPT)", "컴퓨터 비전 (OpenCV, 객체 탐지, 다중 객체 추적, 포즈 추정, 세그멘테이션)", "데이터베이스 (모델링, 정규화, SQL)", "C 시스템 프로그래밍 (파일, 디렉터리, 입출력)", "운영체제, 컴퓨터 네트워크", "HTML, CSS, JavaScript"],
    2024: ["Java 문법과 객체지향 (13개 단원 실습)", "Spring Boot 입문", "서블릿과 MVC 패턴"],
    2023: ["Java 기초와 응용", "JavaScript 응용", "PHP와 데이터베이스"],
}
SKILLS = [("언어", "Python, JavaScript, TypeScript, Java, SQL"), ("데이터·AI", "pandas, scikit-learn, XGBoost, TensorFlow, YOLOv8, Spark"), ("웹", "React, Next.js, Tailwind CSS, FastAPI, Streamlit, Firebase"), ("데이터베이스·배포", "PostgreSQL, SQLite, GitHub Actions, GitHub Pages")]

def page(title, desc, body, root=""):
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@1.3.9/dist/web/static/pretendard.css">
<link rel="stylesheet" href="{root}assets/style.css"></head><body>
{body}
<footer><div class="wrap">전윤성 · <a href="mailto:junyoon37@gmail.com">junyoon37@gmail.com</a> · <a href="https://github.com/jun-yoonsung">GitHub</a></div></footer>
<script src="{root}assets/daily-live.js" defer></script>
</body></html>"""

def daily_list(items, detail=False, limit=0):
    attrs = f' data-live data-total="{len(DAILY)}"' + (f' data-limit="{limit}"' if limit else "") + (' data-detail="1"' if detail else "")
    return f'<ul class="daily"{attrs}>' + "".join(
        f'<li><time datetime="{d["date"]}">{d["date"].replace("-", ".")}</time><div><a href="{e(d["url"])}">{e(d["name"])}</a>{"" if d["status"].startswith("완료") else " <em>개발 중</em>"}'
        + (f'<p>{e(d["detail"])}</p>' if detail and d["detail"] else "") + f'</div><span>{"웹에서 열기" if d["web"] else "코드 보기"}</span></li>'
        for d in items) + "</ul>"

def tech(p): return '<p class="tech">' + e(", ".join(p["tech"])) + "</p>"
def n(y, c=None): return sum(p["year"] == y and (c is None or p["cat"] == c) for p in P)

asc = YEARS[::-1]
def row(label, c): return f"<tr><th scope='row'>{label}</th>" + "".join(f"<td>{n(y, c)}</td>" for y in asc) + f"<td class='sum'>{sum(n(y, c) for y in asc)}</td></tr>"
board = ("<table class='board'><caption>연도별 프로젝트 수. 연도를 누르면 해당 목록으로 이동합니다.</caption><thead><tr><td></td>"
  + "".join(f"<th scope='col'><a href='#y{y}'>{y}</a></th>" for y in asc) + "<th scope='col'>합계</th></tr></thead><tbody>"
  + row("데이터·AI", "data") + row("웹·앱", "web") + "</tbody></table>")
by = {p["id"]: p for p in P}
feat = "".join(f"""<a class="feat" href="projects/{i}.html">{f'<img src="img/{by[i]["imgs"][0][0]}.jpg" alt="{e(by[i]["imgs"][0][1])}">' if by[i].get("imgs") else ''}<h3>{e(by[i]['title'])}</h3><p>{e(by[i]['sum'])}</p></a>""" for i in FEATURED)
years = ""
for y in YEARS:
    items = "".join(f"""<li data-cat="{p['cat']}"><a href="projects/{p['id']}.html"><h3>{e(p['title'])}</h3><p>{e(p['sum'])}</p></a><div class="meta"><span>{e(p['when'])}</span>{tech(p)}</div></li>""" for p in reversed([p for p in P if p["year"] == y]))
    study = "".join(f"<li>{e(s)}</li>" if isinstance(s, str) else f'<li><a href="{s[1]}">{e(s[0])}</a></li>' for s in STUDY.get(y, []))
    years += f"""<section class="year" id="y{y}"><h2>{y}</h2><div><ul class="list">{items}</ul><details><summary>{y}년에 공부한 내용</summary><ul>{study}</ul></details></div></section>"""
skills = "".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in SKILLS)
recent = f'''<section><div class="bar"><h2 class="h">최근 만든 미니 프로젝트</h2><a href="projects/daily-projects.html" data-daily-count>전체 {len(DAILY)}개 보기</a></div>{daily_list(DAILY[:5], limit=5)}</section>''' if DAILY else ""
index = f"""<header class="hero"><div class="wrap"><div><h1>전윤성</h1>
<p class="lead">야구 기록을 모으고 분석해서, 누구나 쓸 수 있는 웹으로 만듭니다.</p>
<p class="bio">세명대학교 AI소프트웨어 전공 졸업 예정 · 신구대학교 IT소프트웨어 졸업<br>로이드케이 인턴 (2026년 7월 ~ 2026년 8월)</p>
<p class="links"><a href="mailto:junyoon37@gmail.com">이메일</a><a href="https://github.com/jun-yoonsung">GitHub</a></p></div>{board}</div></header>
<main class="wrap"><section><h2 class="h">대표 프로젝트</h2><div class="feats">{feat}</div></section>
{recent}<section><div class="bar"><h2 class="h">연도별 프로젝트</h2><div class="filter" role="group" aria-label="분야 선택"><button aria-pressed="true" data-f="all">전체</button><button aria-pressed="false" data-f="data">데이터·AI</button><button aria-pressed="false" data-f="web">웹·앱</button></div></div>{years}</section>
<section><h2 class="h">사용 기술</h2><dl class="skills">{skills}</dl><p class="note">개발에는 AI 코딩 도구를 적극적으로 활용합니다.</p></section></main>
<script>document.querySelectorAll('.filter button').forEach(b=>b.onclick=()=>{{document.querySelectorAll('.filter button').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('.list>li').forEach(l=>l.hidden=b.dataset.f!=='all'&&l.dataset.cat!==b.dataset.f);document.querySelectorAll('.year').forEach(y=>y.hidden=!y.querySelector('.list>li:not([hidden])'))}})</script>"""
(R / "index.html").write_text(page("전윤성 포트폴리오", "야구 데이터 분석과 웹 개발 프로젝트를 연도별로 정리했습니다.", index), encoding="utf-8")

(R / "projects").mkdir(exist_ok=True)
for i, p in enumerate(P):
    links = [(a, b) for a, b in p.get("links", [])]
    if p.get("nb"): links.append(("코드와 실행 결과 보기", f"../notebooks/{p['id']}.html"))
    facts = "".join(f"<div><dt>{e(b)}</dt><dd>{e(a)}</dd></div>" for a, b in p.get("facts", []))
    figs = "".join(f'<figure><img loading="lazy" src="../img/{a}.jpg" alt="{e(c)}"><figcaption>{e(c)}</figcaption></figure>' for a, c in p.get("imgs", []))
    full = f'<h2 class="h sub">전체 목록</h2>{daily_list(DAILY, True)}' if p["id"] == "daily-projects" and DAILY else ""
    prev = P[i - 1] if i else None; nxt = P[i + 1] if i + 1 < len(P) else None
    nav = "".join(f'<a href="{q["id"]}.html">{t}: {e(q["title"])}</a>' for t, q in (("이전", prev), ("다음", nxt)) if q)
    body = f"""<nav class="top"><div class="wrap"><a href="../index.html#y{p['year']}">전윤성 포트폴리오 · {p['year']}</a></div></nav>
<main class="wrap doc"><h1>{e(p['title'])}</h1><p class="when">{e(p['when'])}</p>{tech(p)}
<p class="links dark">{''.join(f'<a href="{b}">{e(a)}</a>' for a, b in links)}</p>
{''.join(f'<p>{e(x)}</p>' for x in p['body'])}{f'<dl class="facts">{facts}</dl>' if facts else ''}{figs}{full}<nav class="pn">{nav}</nav></main>"""
    (R / "projects" / f"{p['id']}.html").write_text(page(p["title"] + " · 전윤성", p["sum"], body, "../"), encoding="utf-8")
print(len(P), "projects")

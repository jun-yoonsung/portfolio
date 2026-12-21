"""daily-projects 저장소의 프로젝트 목록을 읽어 daily.json을 만들고 사이트를 다시 생성한다.

실행: python3 sync_daily.py <daily-projects 폴더 경로>
같은 목록으로 다시 실행하면 결과가 바뀌지 않는다. 목록을 읽지 못하면 아무것도 바꾸지 않고 멈춘다.
"""
import json, pathlib, re, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
SITE = "https://jun-yoonsung.github.io/daily-projects/"
REPO = "https://github.com/jun-yoonsung/daily-projects/tree/main/"


def read_projects(root):
    items = []
    for line in (root / "README.md").read_text(encoding="utf-8").splitlines():
        m = re.match(r"\|\s*\[(\d{4}-\d{2}-\d{2})_([^\]]+)\]", line)
        if not m:
            continue
        cells = [c.strip() for c in line.strip().strip("|").split(" | ")]
        folder = f"{m[1]}_{m[2]}"
        if len(cells) < 4 or not (root / folder).is_dir():
            sys.exit(f"목록을 읽지 못했습니다: {folder}")
        text = re.sub(r"[`*]", "", cells[1])
        name, _, detail = text.partition(" — ")
        web = (root / folder / "index.html").exists()
        items.append({"date": m[1], "name": name, "detail": detail, "status": cells[3], "web": web,
                      "url": (SITE if web else REPO) + folder + "/"})
    return sorted(items, key=lambda x: x["date"], reverse=True)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    items = read_projects(pathlib.Path(sys.argv[1]))
    out = HERE / "daily.json"
    old = json.loads(out.read_text(encoding="utf-8")) if out.exists() else []
    if not items or len(items) < len(old):
        sys.exit(f"프로젝트 수가 줄었습니다({len(old)} → {len(items)}). 확인이 필요해 멈춥니다.")
    out.write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    subprocess.run([sys.executable, str(HERE / "build.py")], check=True)
    print(f"daily-projects {len(items)}개 반영, 최신: {items[0]['date']} {items[0]['name']}")


if __name__ == "__main__":
    main()

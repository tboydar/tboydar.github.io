"""Check the public reading index without fetching or executing remote content."""
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "library"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_url(value, label):
    url = urlsplit(value)
    require(url.scheme == "https" and url.hostname and not url.username
            and not url.password and not any(c.isspace() for c in value), label)
    return url


def main():
    rows = json.loads((LIB / "catalog.json").read_text(encoding="utf8"))["entries"]
    names, notes = set(), set()
    for row in rows:
        name = row["name"]
        require(re.fullmatch(r"[A-Za-z0-9_.-]+", name) and name.lower() not in names,
                f"Invalid or duplicate name: {name}")
        names.add(name.lower())
        note = row["note"].strip()
        require(note and note not in notes, f"Missing or repeated note for {name}")
        notes.add(note)
        require(type(row["fork"]) is bool, f"Invalid fork flag for {name}")
        tags = row["tags"]
        require(0 < len(tags) == len(set(tags)) <= 20 and
                all(re.fullmatch(r"[a-z0-9][-a-z0-9]{0,49}", t) for t in tags),
                f"Check topics for {name}")
        refs = {"read", "focus", "source", "alternate", "upstream", "release"}
        if row.get("contextOnly"):
            require(not refs.intersection(row), f"Unexpected link for {name}")
            continue
        require("focus" in row if row["fork"] else "read" in row, f"Missing link for {name}")
        for key in ("read", "focus", "source", "alternate"):
            if key not in row:
                continue
            url = check_url(row[key], f"Invalid {key} for {name}")
            if key in ("focus", "read"):
                require(url.hostname == "github.com", f"Expected GitHub link for {name}")
                parts = url.path.strip("/").split("/")
                require(len(parts) >= 5 and parts[2] in {"blob", "tree"}, f"Check path for {name}")
                local = parts[:2] == ["tboydar", "tboydar.github.io"]
                require((local and parts[3] == "master") or re.fullmatch(r"[0-9a-f]{40}", parts[3]),
                        f"Unpinned reference for {name}")
                if row["fork"]:
                    require(parts[:2] == ["tboydar", name], f"Unexpected fork source for {name}")
        if "upstream" in row:
            require(re.fullmatch(r"[\w.-]+/[\w.-]+", row["upstream"]), f"Check upstream for {name}")
        if "release" in row:
            release = row["release"]
            url = check_url(release["href"], f"Invalid release for {name}")
            require(url.hostname == "github.com" and release["tag"] and
                    re.fullmatch(r"\d{4}-\d{2}-\d{2}", release["date"]), f"Check release for {name}")

    html = (LIB / "index.html").read_text(encoding="utf8")
    app = (LIB / "app.js").read_text(encoding="utf8")
    readme = (ROOT / "README.md").read_text(encoding="utf8")
    forks = sum(r["fork"] for r in rows)
    require(f'id="total">{len(rows)}<' in html, "Update fallback count in index.html")
    require(f"{len(rows)} 個公開專案，含 {len(rows)-forks} 個非 Fork 和 {forks} 個 Fork" in readme,
            "Update counts in README.md")
    groups = re.findall(r"(\w+):\s*\{\s*repos:\s*\[([^\]]+)\]", app)
    require(len(groups) == 6 and [key for key, _ in groups] == re.findall(r'data-case="(\w+)"', html),
            "Check lesson buttons and ordering")
    for key, members in groups:
        group = re.findall(r"""['"]([A-Za-z0-9_.-]+)['"]""", members)
        require(len(group) == len(set(group)) == 3 and set(group) <= {r["name"] for r in rows},
                f"Missing or duplicate lesson entry in {key}")
    print(f"OK: {len(rows)} notes, {forks} forks, {len(groups)} lessons")


if __name__ == "__main__":
    main()

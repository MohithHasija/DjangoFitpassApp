"""Run once from C:\\Users\\Hasija\\OneDrive\\Desktop\\FitpassCloneDjango:  python setup_home.py
Places the `core` app next to manage.py and wires it into settings.py and urls.py."""
import re, shutil
from pathlib import Path

root = Path(__file__).resolve().parent
manage = next((p for p in [root / "manage.py", *root.glob("*/manage.py")] if p.exists()), None)
if not manage:
    raise SystemExit("manage.py not found. Run this script inside FitpassCloneDjango.")
proj = manage.parent
print("Django project folder:", proj)

src, dst = root / "core", proj / "core"
if src.exists() and src != dst:
    shutil.copytree(src, dst, dirs_exist_ok=True)
    shutil.rmtree(src, ignore_errors=True)
    print("Copied core ->", dst)

settings = next(proj.glob("*/settings.py"), None)
urls = settings.parent / "urls.py" if settings else None
if not settings or not urls.exists():
    raise SystemExit("settings.py / urls.py not found next to manage.py.")

s = settings.read_text(encoding="utf-8")
if not re.search(r"""['"]core['"]""", s):
    shutil.copy(settings, settings.with_suffix(".py.bak"))
    s = re.sub(r"INSTALLED_APPS\s*=\s*\[", 'INSTALLED_APPS = [\n    "core",', s, count=1)
    settings.write_text(s, encoding="utf-8")
    print("Added core to INSTALLED_APPS")

u = urls.read_text(encoding="utf-8")
if "core.urls" not in u:
    shutil.copy(urls, urls.with_suffix(".py.bak"))
    if not re.search(r"from django\.urls import[^\n]*\binclude\b", u):
        u = re.sub(r"from django\.urls import ([^\n]+)", r"from django.urls import \1, include", u, count=1)
    u = re.sub(r"urlpatterns\s*=\s*\[", 'urlpatterns = [\n    path("", include("core.urls")),', u, count=1)
    urls.write_text(u, encoding="utf-8")
    print("Added home route to urls.py")

print("Done. Now run:  python manage.py runserver")

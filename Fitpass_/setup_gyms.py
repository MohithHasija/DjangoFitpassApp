"""Run once from the folder that contains manage.py:  python setup_gyms.py
1) installs Pillow (needed for image uploads)  2) adds MEDIA settings  3) lets Django serve uploaded photos."""
import re
import subprocess
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
manage = next((p for p in [here / "manage.py", *here.glob("*/manage.py")] if p.exists()), None)
if not manage:
    raise SystemExit("manage.py not found. Run this script from the folder that has manage.py.")
proj = manage.parent
settings = next(proj.glob("*/settings.py"), None)
urls = settings.parent / "urls.py" if settings else None
if not settings or not urls.exists():
    raise SystemExit("settings.py / urls.py not found.")


def active_text(path):
    """File text without comment lines, so a comment can never fool our checks."""
    return "\n".join(l for l in path.read_text(encoding="utf-8").splitlines() if not l.strip().startswith("#"))


print("Installing Pillow...")
subprocess.run([sys.executable, "-m", "pip", "install", "pillow"], check=False)

if not re.search(r"^\s*MEDIA_ROOT\s*=", active_text(settings), re.M):
    settings.with_suffix(".py.bak2").write_text(settings.read_text(encoding="utf-8"), encoding="utf-8")
    with settings.open("a", encoding="utf-8") as f:
        f.write('\n\n# Added by setup_gyms.py: where uploaded gym photos are stored\n'
                'MEDIA_URL = "media/"\nMEDIA_ROOT = BASE_DIR / "media"\n')
    print("Added MEDIA_URL / MEDIA_ROOT to", settings.name)
else:
    print("settings.py already has MEDIA_ROOT, skipped")

if "static(settings.MEDIA_URL" not in active_text(urls):
    urls.with_suffix(".py.bak2").write_text(urls.read_text(encoding="utf-8"), encoding="utf-8")
    with urls.open("a", encoding="utf-8") as f:
        f.write('\n\n# Added by setup_gyms.py: serve uploaded photos while developing\n'
                'from django.conf import settings\n'
                'from django.conf.urls.static import static\n'
                'urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)\n')
    print("Added media route to", urls.name)
else:
    print("urls.py already serves media, skipped")

print("\nDone. Next:  python manage.py makemigrations   then   python manage.py migrate")

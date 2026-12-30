"""Mirror committed camp website assets into its Google Drive desktop folder."""
import hashlib
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

repo = Path(__file__).resolve().parent
destination = Path("G:/我的雲端硬碟/2027暑假自然夏令營網站（錦湖與口湖）")
if not destination.is_dir():
    raise SystemExit("請先掛載 Google Drive 並確認網站資料夾位置。")

def git(*args):
    return subprocess.check_output(["git", *args], cwd=repo)

revision = git("rev-parse", "HEAD").decode().strip()
paths = git("ls-tree", "-rz", "--name-only", revision).decode().split("\0")
assets = [name for name in paths if name and name not in {"README.md", "AGENTS.md", "sync_drive.py"} and not name.startswith(".")]
with TemporaryDirectory(dir=destination) as temp:
    staging = Path(temp)
    archive = staging / "完整網站.zip"
    with ZipFile(archive, "w", ZIP_DEFLATED) as bundle:
        for name in assets:
            data = git("show", f"{revision}:{name}")
            staged = staging / name
            staged.parent.mkdir(parents=True, exist_ok=True)
            staged.write_bytes(data)
            bundle.writestr(name, data)
    with ZipFile(archive) as bundle:
        for name in assets:
            target = destination / name
            target.parent.mkdir(parents=True, exist_ok=True)
            (staging / name).replace(target)
            if hashlib.sha256(target.read_bytes()).digest() != hashlib.sha256(bundle.read(name)).digest():
                raise RuntimeError(f"同步校驗失敗：{name}")
    archive.replace(destination / archive.name)
print(f"Verified {len(assets)} files, revision {revision[:8]}.")

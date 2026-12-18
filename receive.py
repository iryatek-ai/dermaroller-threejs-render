import sys,hashlib,base64,re,io,zipfile,subprocess
from pathlib import Path
run,folder=sys.argv[1:]
dest=Path(folder)
raw=subprocess.check_output(['gh','run','view',run,'-R','iryatek-ai/dermaroller-threejs-render','--log'])
checksum=re.search(rb'([0-9a-f]{64})  film.zip',raw)
data=base64.b64decode(b''.join(re.findall(rb'film-part ([a-zA-Z0-9+/=]{8,})',raw)))
if not checksum or checksum[1].decode()!=hashlib.sha256(data).hexdigest():raise ValueError('Incomplete transfer')
print('Verified',len(data),'bytes')
with zipfile.ZipFile(io.BytesIO(data)) as z:
 for name in z.namelist():
  if not re.fullmatch(r'frames/\d{4}\.jpg|sheet\.jpg|Dermaroller\.mp4|info\.json',name):raise ValueError(name)
  z.extract(name,dest)

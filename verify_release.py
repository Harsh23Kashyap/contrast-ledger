import hashlib,json,pathlib,subprocess,sys
p=pathlib.Path(__file__).parent
for n,h in json.loads((p/'WEBSITE_RELEASE.json').read_text()).items():assert hashlib.sha256((p/n).read_bytes()).hexdigest()==h,n
for n,h in json.loads((p/'FREEZE.json').read_text()).items():assert hashlib.sha256((p/n).read_bytes()).hexdigest()==h,n
for name in ['first','fresh']:subprocess.run([sys.executable,'check.py','results/'+name],check=True,cwd=p)
subprocess.run([sys.executable,'check_site.py'],check=True,cwd=p)
subprocess.run(['node','check_web_math.mjs'],check=True,cwd=p)
print('Release/science/website math verified')

subprocess.run([sys.executable,"check_design_alignment.py"],check=True,cwd=p)

import hashlib,json,pathlib
p=pathlib.Path(__file__).parent;d=json.loads((p/'website/study.json').read_text());assert d['cohort']==json.loads((p/'cohort.json').read_text());assert d['analysis']==json.loads((p/'results/first/analysis.json').read_text());assert d['source']==json.loads((p/'SOURCE_PIN.json').read_text())
for n,h in json.loads((p/'FREEZE.json').read_text()).items():assert hashlib.sha256((p/n).read_bytes()).hexdigest()==h,n
assert len(d['analysis']['settings'])==52 and len(d['analysis']['cases'])==468
print('Site source/52settings/468cases equal frozen science;7seals unchanged')

assert d["design_alignment"]==json.loads((p/"results/design-alignment.json").read_text())

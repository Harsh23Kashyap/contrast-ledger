"""Explicitly post-hoc structural subset; never rewrites the prospective study."""
from fractions import Fraction as F
import json
from pathlib import Path
p=Path('.');c=json.loads((p/'cohort.json').read_text());r=json.loads((p/'results/first/analysis.json').read_text());selected=[]
for s in c['settings']:
    a=F(s['covariance'][0][0]);cov=F(s['covariance'][0][1]);d=F(s['covariance'][1][1])
    if cov!=-a:continue
    true_variance=d-a;assert true_variance>0
    saved=next(row for row in r['settings'] if row['id']==s['id']);assert abs(saved['sum_variance']-float(true_variance))<1e-14
    assert saved['width_relation']==('equal' if a==0 else 'wider')
    selected.append({'id':s['id'],'control':s['control'],'base_variance':str(a),'interaction_variance':str(d),'sum_variance':str(true_variance),'relation':saved['width_relation']})
out={'scope':'Post-hoc structural subset of the unchanged generic grid; not actual fitted covariance','independent_group_identity':'Cov(base, interaction) = -Var(base)','noncontrol_count':sum(not s['control'] for s in selected),'control_count':sum(s['control'] for s in selected),'selected':selected,'passed':True};(p/'results/design-alignment.json').write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))

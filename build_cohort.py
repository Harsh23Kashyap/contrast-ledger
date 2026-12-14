from decimal import Decimal as D
import itertools,json
from pathlib import Path

def build():
    settings=[]
    for se,ratio,rho in itertools.product(['0.1','0.3'],['0.25','0.5','1','2','4'],['-0.9','-0.5','0','0.5','0.9']):
        s=D(se);b=D(ratio)*s;r=D(rho);settings.append({'id':f'C{len(settings):02d}','interaction_se':se,'base_se':str(b),'correlation':rho,'covariance':[[str(b*b),str(r*b*s)],[str(r*b*s),str(s*s)]],'control':False})
    for se in ['0.1','0.3']:
        s=D(se);settings.append({'id':f'C{len(settings):02d}','interaction_se':se,'base_se':'0','correlation':None,'covariance':[['0','0'],['0',str(s*s)]],'control':True})
    cases=[{'id':f'{s["id"]}-B{i}-D{j}','setting':s['id'],'base':b,'interaction':d} for s in settings for i,b in enumerate(['-0.4','0','0.4']) for j,d in enumerate(['-0.3','0','0.3'])]
    return {'kind':'Prospectively authored covariance/coefficients diagnostic, not patient observations','settings':settings,'cases':cases,'wald_z':'1.96'}
if __name__=='__main__':Path('cohort.json').write_text(json.dumps(build(),indent=2)+'\n')

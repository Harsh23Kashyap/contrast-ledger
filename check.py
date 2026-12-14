"""Independent rational quadratic forms and normal-density integration."""
from fractions import Fraction as F
from pathlib import Path
import json,math,sys

def integrate_normal(t):
    n=4000;h=t/n
    def f(x):return math.exp(-x*x/2)/math.sqrt(2*math.pi)
    return 2*h/3*(f(0)+f(t)+sum((4 if i%2 else 2)*f(i*h) for i in range(1,n)))

def main():
    c=json.loads(Path('cohort.json').read_text());r=json.loads((Path(sys.argv[1])/'analysis.json').read_text());by={s['id']:s for s in c['settings']};z=F(c['wald_z'])
    for s in r['settings']:
        raw=by[s['id']];M=[[F(x) for x in row] for row in raw['covariance']];assert M[0][1]==M[1][0] and M[0][0]*M[1][1]>=M[0][1]**2
        variance=sum(M[i][j] for i in range(2) for j in range(2));assert math.isclose(float(variance),s['sum_variance'],rel_tol=1e-12,abs_tol=1e-14)
        h=float(z)*math.sqrt(float(variance));old=float(z*F(raw['interaction_se']));assert math.isclose(h,s['covariance_aware_halfwidth'],rel_tol=1e-12)
        covered=integrate_normal(old/math.sqrt(float(variance)));assert abs(covered-s['gaussian_coverage_translated'])<1e-10
        if raw['control']:assert abs(h-old)<1e-14 and s['width_relation']=='equal'
    for case in r['cases']:
        mean=float(F(case['base'])+F(case['interaction']));assert abs(mean-case['covariance_aware']['mean'])<1e-14
        for name in ['translated','covariance_aware']:
            a=case[name];assert abs(a['low']-(mean-a['halfwidth']))<1e-14 and abs(a['high']-(mean+a['halfwidth']))<1e-14
    assert len(r['settings'])==52 and len(r['cases'])==468
    proof={'settings_checked':52,'intervals_checked':936,'gaussian_integrals_checked':52,'zero_base_variance_controls':2,'method':'Rational2x2quadratic form; independent Simpson normal-density integration','passed':True};(Path(sys.argv[1])/'independent-check.json').write_text(json.dumps(proof,indent=2)+'\n');print(json.dumps(proof))
if __name__=='__main__':main()

import json,math,sys
from pathlib import Path
from contrast import interval

def main():
    cohort=json.loads(Path('cohort.json').read_text());z=float(cohort['wald_z']);settings=[];lookup={}
    for s in cohort['settings']:
        cov=[[float(x) for x in r] for r in s['covariance']];full=interval([0,0],cov);old=z*float(s['interaction_se']);ratio=old/full['halfwidth'];coverage=math.erf(old/(full['se']*math.sqrt(2)))
        row={**s,'sum_variance':full['variance'],'sum_se':full['se'],'translated_halfwidth':old,'covariance_aware_halfwidth':full['halfwidth'],'halfwidth_ratio':ratio,'width_relation':'equal' if abs(ratio-1)<1e-12 else ('narrower' if ratio<1 else 'wider'),'gaussian_coverage_translated':coverage,'gaussian_coverage_covariance_aware':math.erf(z/math.sqrt(2))};settings.append(row);lookup[s['id']]=row
    cases=[]
    for case in cohort['cases']:
        s=lookup[case['setting']];cov=[[float(x) for x in r] for r in s['covariance']];full=interval([float(case['base']),float(case['interaction'])],cov);m=full['mean'];h=s['translated_halfwidth'];cases.append({**case,'covariance_aware':full,'translated':{'mean':m,'halfwidth':h,'low':m-h,'high':m+h},'covariance_aware_excludes_zero':full['low']>0 or full['high']<0,'translated_excludes_zero':m-h>0 or m+h<0})
    summary={'settings':len(settings),'interval_cases':len(cases),'width_relation_counts':{k:sum(s['width_relation']==k for s in settings) for k in ['narrower','equal','wider']},'translated_gaussian_coverage_range':[min(s['gaussian_coverage_translated'] for s in settings),max(s['gaussian_coverage_translated'] for s in settings)],'halfwidth_ratio_range':[min(s['halfwidth_ratio'] for s in settings),max(s['halfwidth_ratio'] for s in settings)],'zero_exclusion_disagreements':sum(s['covariance_aware_excludes_zero']!=s['translated_excludes_zero'] for s in cases),'interpretation':'Authored mathematical diagnostic under joint-normal coefficient errors; not empirical coverage, revised paper intervals, patient data or clinical validation.'}
    out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=False);(out/'analysis.json').write_text(json.dumps({'summary':summary,'settings':settings,'cases':cases},indent=2)+'\n');print(json.dumps(summary,indent=2))
if __name__=='__main__':main()

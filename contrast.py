"""Independent two-coefficient contrast, without third-party source code."""
import math

def interval(coefficients,covariance,weights=(1,1),z=1.96):
    values=[*coefficients,*weights,z,*covariance[0],*covariance[1]]
    if any(not math.isfinite(x) for x in values):raise ValueError('All inputs must be finite')
    if len(coefficients)!=2 or len(weights)!=2 or len(covariance)!=2 or any(len(r)!=2 for r in covariance):raise ValueError('Expected two coefficients and a2x2 covariance')
    a,b=covariance[0];c,d=covariance[1]
    if a<0 or d<0 or z<=0:raise ValueError('Negative variance or nonpositive critical value')
    tolerance=1e-12*max(a,d,abs(b),abs(c),1e-300)
    if abs(b-c)>tolerance:raise ValueError('Covariance must be symmetric')
    b=(b+c)/2
    if a*d-b*b < -1e-12*max(a*d,b*b,1e-300):raise ValueError('Covariance must be positive semidefinite')
    mean=sum(w*v for w,v in zip(weights,coefficients));u,v=weights
    variance=u*u*a+2*u*v*b+v*v*d
    if variance < -tolerance:raise ValueError('Negative contrast variance')
    variance=max(0,variance);se=math.sqrt(variance);halfwidth=z*se
    return {'mean':mean,'variance':variance,'se':se,'halfwidth':halfwidth,'low':mean-halfwidth,'high':mean+halfwidth}

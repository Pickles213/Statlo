"""Statlo calculation engine — Python standard library only.

This is the authoritative engine for all six interactive activities.
The browser only collects inputs and draws Python-computed results.
"""
from __future__ import annotations

from collections import Counter
from itertools import combinations
from statistics import NormalDist, mean, median, pvariance
from math import ceil, comb, isclose, isfinite, sqrt
import csv
import io
import re

NORMAL = NormalDist()
MAX_COMBINATIONS = 20_000


def numerical(v, label):
    if v is None or isinstance(v, bool) or str(v).strip() == "":
        raise ValueError(f"{label} must be a valid number.")
    try:
        out = float(v)
    except (ValueError, TypeError):
        raise ValueError(f"{label} must be a valid number.") from None
    if not isfinite(out):
        raise ValueError(f"{label} must be a finite number.")
    return out


def positive(v, label):
    out = numerical(v, label)
    if out <= 0:
        raise ValueError(f"{label} must be greater than zero.")
    return out


def whole(v, label, minimum=0):
    out = numerical(v, label)
    if not out.is_integer() or out < minimum or out > 10**12:
        raise ValueError(f"{label} must be a whole number ≥ {minimum}.")
    return int(out)


def probability(v, label):
    out = numerical(v, label)
    if not 0 <= out <= 1:
        raise ValueError(f"{label} must be between 0 and 1.")
    return out


def close(a, b, tol=1e-9):
    return isclose(a, b, abs_tol=tol, rel_tol=0)


def parse_csv_table(text, *, is_pmf=False):
    if not isinstance(text, str) or len(text) > 60_000:
        raise ValueError('Enter a valid CSV table (maximum 60,000 characters).')
    try:
        records = [list(map(str.strip, row)) for row in csv.reader(io.StringIO(text), strict=True) if row and any(c.strip() for c in row)]
    except csv.Error as exc:
        raise ValueError(f'Invalid CSV table: {exc}') from None
    if len(records) < 3 or len(records[0]) < 3:
        raise ValueError('CSV needs a header, at least two data rows, and two data columns.')
    if len(records) > 101 or len(records[0]) > 101:
        raise ValueError('Maximum table size is 100 rows × 100 columns.')
    cols = records[0][1:]
    if any(not x for x in cols) or len(cols) != len(set(cols)):
        raise ValueError('Column headings must be nonempty and distinct.')
    names, matrix = [], []
    for idx, row in enumerate(records[1:], start=2):
        if len(row) != len(records[0]):
            raise ValueError(f'Row {idx} has {len(row)} cells; expected {len(records[0])}.')
        if not row[0] or row[0] in names:
            raise ValueError('Row labels must be nonempty and distinct.')
        names.append(row[0])
        numeric_row = []
        for j, val in enumerate(row[1:]):
            label = f'Value for {row[0]}, {cols[j]}'
            numeric_row.append(probability(val, label) if is_pmf else whole(val, label))
        matrix.append(numeric_row)
    return {'rows': names, 'cols': cols, 'matrix': matrix}


def activity_1(v):
    d = parse_csv_table(v.get('table'))
    matrix = d['matrix']; rows = d['rows']; cols = d['cols']
    row_total = list(map(sum, matrix))
    col_total = [sum(row[j] for row in matrix) for j in range(len(cols))]
    total = sum(row_total)
    if total <= 0:
        raise ValueError('The grand total must be greater than 0.')
    if v.get('row') not in rows:
        raise ValueError('Selected row must match a row label in the table.')
    if v.get('col') not in cols:
        raise ValueError('Selected column must match a column label in the table.')
    ri = rows.index(v['row'])
    ci = cols.index(v['col'])
    pr = [x/total for x in row_total]; pc = [x/total for x in col_total]
    joint = matrix[ri][ci] / total
    selected = dict(row=rows[ri], col=cols[ci], joint=joint, rowMarginal=pr[ri], colMarginal=pc[ci],
        union=pr[ri]+pc[ci]-joint, colGivenRow=matrix[ri][ci]/row_total[ri] if row_total[ri] else None,
        rowGivenCol=matrix[ri][ci]/col_total[ci] if col_total[ci] else None,
        independenceProduct=pr[ri]*pc[ci], independent=close(joint, pr[ri]*pc[ci]),
        count=matrix[ri][ci], rowCount=row_total[ri], colCount=col_total[ci])
    return {**d,'rowTotal':row_total,'colTotal':col_total,'N':total,'pr':pr,'pc':pc,
        'probabilities':[[x/total for x in row] for row in matrix], 'selected':selected}


def activity_2(v):
    d = parse_csv_table(v.get('table'), is_pmf=True)
    xs = [numerical(s,'X heading') for s in d['rows']]
    ys = [numerical(s,'Y heading') for s in d['cols']]
    if len(set(xs)) != len(xs) or len(set(ys)) != len(ys):
        raise ValueError('X and Y values must each be distinct.')
    matrix = d['matrix']
    row_probs = list(map(sum,matrix))
    col_probs = [sum(row[j] for row in matrix) for j in range(len(ys))]
    total = sum(row_probs)
    if not close(total,1,1e-7):
        raise ValueError(f'Probabilities add up to {total:.7f}; a valid distribution must sum to 1.0000000.')
    X = numerical(v.get('queryX',xs[0]),'Selected X')
    Y = numerical(v.get('queryY',ys[0]),'Selected Y')
    if X not in xs or Y not in ys:
        raise ValueError('Selected X and Y must exist in the table.')
    xi, yi = xs.index(X), ys.index(Y)
    max_x = numerical(v.get('maxX',xs[0]), 'X upper bound')
    # 'minSum' is a legacy field key; event is <= as required by Activity 2, Q9.
    sum_upper = numerical(v.get('minSum',2),'X+Y upper bound')
    checks=[]
    for i,x in enumerate(xs):
        for j,y in enumerate(ys):
            p = matrix[i][j]; product = row_probs[i]*col_probs[j]
            checks.append({'x':x,'y':y,'p':p,'product':product,'equal':close(p,product)})
    return {**d,'xs':xs,'ys':ys,'rowProb':row_probs,'colProb':col_probs,'total':total,
        'EX':sum(x*p for x,p in zip(xs,row_probs)),'EY':sum(y*p for y,p in zip(ys,col_probs)),
        'pxle':sum(p for x,p in zip(xs,row_probs) if x<=max_x),
        'equal':sum(matrix[i][j] for i,x in enumerate(xs) for j,y in enumerate(ys) if close(x,y)),
        'psum':sum(matrix[i][j] for i,x in enumerate(xs) for j,y in enumerate(ys) if x+y<=sum_upper),
        'maxX':max_x,'minSum':sum_upper,'given':matrix[xi][yi]/row_probs[xi] if row_probs[xi] else None,
        'selectedX':X,'selectedY':Y,'selectedJoint':matrix[xi][yi],
        'independent':all(c['equal'] for c in checks),'checks':checks,
        'pProduct':probability(v.get('firstPass',.92),'First event probability')*probability(v.get('secondPass',.88),'Second event probability')}


def distribution(values):
    # Round only the bucket key to prevent mathematically equal means splitting due to float accumulation.
    counts = Counter(round(x,9) for x in values)
    return [{'value':k,'frequency':count,'p':count/len(values)} for k,count in sorted(counts.items())]


def activity_3(v):
    popstr = v.get('population','')
    xs = [numerical(s,'Population value') for s in re.split(r'[\s,;]+',str(popstr).strip()) if s]
    if not 3 <= len(xs) <= 25:
        raise ValueError('Enter 3–25 population values.')
    a = whole(v.get('nA'),'First sample size',1)
    b = whole(v.get('nB'),'Second sample size',1)
    if a>len(xs) or b>len(xs):
        raise ValueError('Sample size cannot exceed the population size.')
    if comb(len(xs),a)>MAX_COMBINATIONS or comb(len(xs),b)>MAX_COMBINATIONS:
        raise ValueError('Too many combinations (max 20,000 per size). Reduce the population or sample size.')
    first = list(map(list,combinations(xs,a))); second = list(map(list,combinations(xs,b)))
    means_a=[mean(s) for s in first]; means_b=[mean(s) for s in second]
    medians=[median(s) for s in second]
    mu=mean(xs); sig2=pvariance(xs)
    def stat(values):
        return {'E':mean(values),'variance':pvariance(values),'distribution':distribution(values),'values':values}
    est_a=stat(means_a); est_b=stat(means_b); med=stat(medians)
    msem=est_b['variance']+(est_b['E']-mu)**2
    msed=med['variance']+(med['E']-mu)**2
    best='Both estimators have the same MSE' if close(msem,msed) else 'Sample mean' if msem<msed else 'Sample median'
    N=len(xs)
    return {'xs':xs,'N':N,'nA':a,'nB':b,'mu':mu,'sig2':sig2,'sigma':sqrt(sig2),
        'as':first,'bs':second,'estA':est_a,'estB':est_b,'med':med,
        'theoryA':(sig2/a)*(N-a)/(N-1),'theoryB':(sig2/b)*(N-b)/(N-1),
        'meanMSE':msem,'medianMSE':msed,'recommended':best}


def activity_4(v):
    mu=numerical(v.get('mu'),'Population mean'); sigma=positive(v.get('sigma'),'Population SD')
    n=whole(v.get('n'),'Sample size',1)
    a=numerical(v.get('a'),'Left-tail cutoff'); b=numerical(v.get('b'),'Right-tail cutoff')
    l=numerical(v.get('lower'),'Interval lower bound'); u=numerical(v.get('upper'),'Interval upper bound')
    delta=positive(v.get('delta'),'Distance from mean')
    percentile=probability(v.get('percentile'),'Cutoff percentile')
    if l>u: raise ValueError('Interval lower bound must not exceed the upper bound.')
    if percentile<=0 or percentile>=1: raise ValueError('Percentile must be strictly between 0 and 1.')
    se=sigma/sqrt(n)
    z=lambda x:(x-mu)/se
    cutoff_z=NORMAL.inv_cdf(percentile)
    return {'mu':mu,'sigma':sigma,'n':n,'se':se,'a':a,'b':b,'l':l,'u':u,'delta':delta,
        'percentile':percentile,'less':NORMAL.cdf(z(a)),'greater':1-NORMAL.cdf(z(b)),
        'between':NORMAL.cdf(z(u))-NORMAL.cdf(z(l)),
        'within':NORMAL.cdf(delta/se)-NORMAL.cdf(-delta/se),'cutoffZ':cutoff_z,
        'cutoff':mu+cutoff_z*se,
        'approximate':('n ≥ 30: the CLT is commonly useful if observations are independent and have finite variance.' if n>=30
                       else 'n < 30: normal approximation can be poor for strongly skewed populations.')}


def activity_5(v):
    meanx=numerical(v.get('mean'),'Sample mean'); s=positive(v.get('s'),'Sample standard deviation')
    n=whole(v.get('n'),'Mean sample size',2)
    successes=whole(v.get('successes'),'Successes'); np=whole(v.get('np'),'Proportion sample size',1)
    if successes>np: raise ValueError('Successes cannot exceed the sample size.')
    z=positive(v.get('z'),'Confidence z-value'); desired=positive(v.get('desired'),'Target margin of error')
    p=successes/np; sem=s/sqrt(n); sep=sqrt(p*(1-p)/np)
    target=(z*s/desired)**2
    if not isfinite(target) or target>10_000_000:
        raise ValueError('Required sample size too large (limit 10 million).')
    required=max(2,ceil(target-1e-10))
    # Verify the minimum using direct inequalities (same mathematical criterion as an increasing loop).
    loopn=2
    while z*s/sqrt(loopn)>desired+1e-12:
        loopn+=1
    def maybe_variance(key,label):
        x=v.get(key)
        if x is None or str(x).strip()=='': return None
        val=numerical(x,label)
        if val<0: raise ValueError(f'{label} must be nonnegative.')
        return val
    vm=maybe_variance('varMean','Mean estimator variance')
    vd=maybe_variance('varMedian','Median estimator variance')
    best=None if vm is None or vd is None else 'Equal variance' if close(vm,vd) else 'Mean estimator' if vm<vd else 'Median estimator'
    return {'meanX':meanx,'s':s,'n':n,'p':p,'successes':successes,'np':np,'z':z,'desired':desired,
        'seMean':sem,'seProp':sep,'meMean':z*sem,'meProp':z*sep,'required':required,'loopN':loopn,
        'varianceMean':vm,'varianceMedian':vd,'bestVariance':best}


def critical_z(level):
    if close(level,90):return 1.645
    if close(level,95):return 1.96
    if close(level,99):return 2.58
    return NORMAL.inv_cdf((1+level/100)/2)


def activity_6(v):
    xbar=numerical(v.get('xbar'),'Sample mean'); s=positive(v.get('s'),'Sample SD')
    n=whole(v.get('n'),'Mean sample size',2)
    successes=whole(v.get('successes'),'Successes'); np=whole(v.get('np'),'Proportion sample size',1)
    if successes>np: raise ValueError('Successes cannot exceed the sample size.')
    levels=[numerical(q,'Confidence level') for q in re.split(r'[,;\s]+',str(v.get('levels','')).strip()) if q]
    if not 1<=len(levels)<=7 or any(not 0<q<100 for q in levels):
        raise ValueError('Provide 1–7 confidence levels between 0% and 100%.')
    prop_level=numerical(v.get('propLevel',95),'Proportion confidence level')
    if not 0<prop_level<100: raise ValueError('Proportion confidence level must be between 0 and 100%.')
    threshold=probability(v.get('threshold'),'Claimed population proportion')
    p=successes/np; sem=s/sqrt(n); sep=sqrt(p*(1-p)/np)
    intervals=[]
    for level in levels:
        z=critical_z(level); margin=z*sem
        intervals.append({'level':level,'z':z,'margin':margin,'lo':xbar-margin,'hi':xbar+margin})
    zp=critical_z(prop_level); pm=zp*sep; lo=p-pm; hi=p+pm
    verdict=('Supported: the entire interval is above the claimed threshold.' if lo>threshold
        else 'Not supported: the entire interval is at or below the threshold.' if hi<=threshold
        else 'Not established: the interval overlaps the claimed threshold.')
    return {'xbar':xbar,'s':s,'n':n,'np':np,'successes':successes,'p':p,
        'seMean':sem,'seProp':sep,'intervals':intervals,'propLevel':prop_level,
        'propZ':zp,'propMargin':pm,'propLo':lo,'propHi':hi,'threshold':threshold,'verdict':verdict}

CALCULATORS={1:activity_1,2:activity_2,3:activity_3,4:activity_4,5:activity_5,6:activity_6}


def calculate(activity, inputs):
    if activity not in CALCULATORS:
        raise ValueError('Choose an activity from 1 through 6.')
    if not isinstance(inputs,dict):
        raise ValueError('Inputs must be a JSON object.')
    return CALCULATORS[activity](inputs)

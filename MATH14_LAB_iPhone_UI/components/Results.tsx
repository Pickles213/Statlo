import React from 'react';
import {StyleSheet,Text,View} from 'react-native';
import {Card,Divider,Muted} from '@/components/ui';
import {BarGraph,ConfidencePlot,NormalCurve,ProbabilityHeatmap} from '@/components/Charts';
import {C,T,fmt,pct} from '@/constants/theme';
import type {Id} from '@/lib/activities';
function BigNumber({label,value,sub}:{label:string;value:string;sub?:string}) {
 return <View style={styles.stat}><Muted style={styles.statLabel}>{label}</Muted><Text selectable style={styles.statValue}>{value}</Text>{sub ? <Muted style={styles.statLabel}>{sub}</Muted> : null}</View>;
}
function StatGrid({children}:{children:React.ReactNode}) {
 return <View style={styles.grid}>{children}</View>;
}
function Formula({title,expression,detail}:{title:string;expression:string;detail?:string}) {
 return <View style={styles.formulaRow}><Text style={T.label}>{title}</Text><Text selectable style={styles.formula}>{expression}</Text>{detail ? <Muted style={styles.detail}>{detail}</Muted> : null}</View>;
}
function Title({children}:{children:React.ReactNode}) {
 return <Text accessibilityRole="header" style={styles.title}>{children}</Text>;
}
export function Results({activity:r,result:d}:{activity:Id;result:any}){
 if(!d)return null;
 return <View style={styles.results}>
  {r===1?<>
   <Card><Title>Probability overview</Title><StatGrid><BigNumber label="Grand total" value={fmt(d.N,0)} sub="observations"/><BigNumber label="Selected joint P" value={fmt(d.selected.joint)} sub={`P(${d.selected.row} ∩ ${d.selected.col})`}/><BigNumber label="Marginal P(row)" value={fmt(d.selected.rowMarginal)}/><BigNumber label="Marginal P(column)" value={fmt(d.selected.colMarginal)}/><BigNumber label="Union P(row ∪ col)" value={fmt(d.selected.union)}/><BigNumber label="Conditional P(col | row)" value={fmt(d.selected.colGivenRow)}/></StatGrid>
   <Divider/><Title>How it was calculated</Title><Formula title="Joint probability" expression={`${d.selected.count} / ${d.N} = ${fmt(d.selected.joint)}`}/><Formula title="Conditional probability" expression={`${d.selected.count} / ${d.selected.rowCount} = ${fmt(d.selected.colGivenRow)}`}/><Formula title="Independence test" expression={`${fmt(d.selected.joint)} vs ${fmt(d.selected.independenceProduct)}`} detail={d.selected.independent?'Selected events are independent.':'Selected events are not independent.'}/></Card>
   <Card><Title>Marginal probability by row</Title><BarGraph items={d.rows.map((name:string,i:number)=>({label:name,value:d.pr[i]}))}/><Divider/><Title>By column</Title><BarGraph items={d.cols.map((name:string,i:number)=>({label:name,value:d.pc[i]}))} color={C.blue}/></Card>
  </>:null}
  {r===2?<>
   <Card><Title>Expected values and events</Title><StatGrid><BigNumber label="E(X)" value={fmt(d.EX,2)}/><BigNumber label="E(Y)" value={fmt(d.EY,2)}/><BigNumber label={`P(X ≤ ${d.maxX})`} value={fmt(d.pxle)}/><BigNumber label={`P(X + Y ≤ ${d.minSum})`} value={fmt(d.psum)}/><BigNumber label="P(X = Y)" value={fmt(d.equal)}/><BigNumber label={`P(Y=${d.selectedY} | X=${d.selectedX})`} value={fmt(d.given)}/></StatGrid><Divider/><Formula title="Independent event multiplication" expression={`${fmt(d.pProduct)} = P(A) × P(B)`}/><Formula title="Random variable independence" expression={d.independent?'Independent':'Not independent'} detail="Each joint probability must equal the product of the corresponding marginals."/></Card>
   <Card><Title>Joint probability heatmap</Title><ProbabilityHeatmap rows={d.rows} cols={d.cols} matrix={d.matrix}/><Muted style={{marginTop:10,fontSize:11}}>Darker cells indicate a higher probability.</Muted></Card>
   <Card><Title>Marginal distribution of X</Title><BarGraph items={d.rows.map((label:string,i:number)=>({label,value:d.rowProb[i]}))}/></Card>
  </>:null}
  {r===3?<>
   <Card><Title>Population summary</Title><StatGrid><BigNumber label="Population size N" value={String(d.N)}/><BigNumber label="Mean μ" value={fmt(d.mu,2)}/><BigNumber label="Variance σ²" value={fmt(d.sig2,2)}/><BigNumber label="Standard deviation σ" value={fmt(d.sigma,2)}/></StatGrid><Divider/><Formula title="Sample mean unbiasedness" expression={`E(x̄) = ${fmt(d.estB.E,3)} ; μ = ${fmt(d.mu,3)}`}/><Formula title="Sample median unbiasedness" expression={`E(m) = ${fmt(d.med.E,3)} ; μ = ${fmt(d.mu,3)}`}/><Formula title="Variance of mean estimator" expression={`${fmt(d.estB.variance,4)} = (σ²/n) × (N−n)/(N−1)`}/><Formula title="Variance of median estimator" expression={fmt(d.med.variance,4)} detail={`Recommended: ${d.recommended}`}/></Card>
   <Card><Title>Sampling mean distribution (n={d.nA})</Title><BarGraph maxBars={24} items={d.estA.distribution.map((o:any)=>({label:fmt(o.value,2),value:o.p}))}/><Divider/><Title>Sampling median (n={d.nB})</Title><BarGraph maxBars={24} color={C.blue} items={d.med.distribution.map((o:any)=>({label:fmt(o.value,2),value:o.p}))}/></Card>
   <Card><Title>All sample combinations</Title><Muted style={{marginBottom:13}}>First {Math.min(30,d.totalB||d.bs.length)} of {d.totalB||d.bs.length} samples for n={d.nB}.</Muted>{d.bs.slice(0,30).map((a:number[],i:number)=><View key={i} style={styles.sampleRow}><Text style={styles.sampleValues}>({a.join(', ')})</Text><Text style={styles.sampleEstimates}>x̄ {fmt(d.estB.values[i],2)} · m {fmt(d.med.values[i],2)}</Text></View>)}</Card>
  </>:null}
  {r===4?<>
   <Card><Title>Sampling distribution</Title><StatGrid><BigNumber label="Population mean μ" value={fmt(d.mu,2)}/><BigNumber label="Standard error" value={fmt(d.se,4)}/><BigNumber label={`P(x̄ < ${d.a})`} value={fmt(d.less)}/><BigNumber label={`P(x̄ > ${d.b})`} value={fmt(d.greater)}/><BigNumber label="Interval probability" value={fmt(d.between)}/><BigNumber label="Within ± distance" value={fmt(d.within)}/></StatGrid><Divider/><Formula title="Standard error" expression={`SE = ${fmt(d.sigma,2)} / √${d.n} = ${fmt(d.se)}`}/><Formula title="Upper percentile cutoff" expression={`x̄ = μ + z × SE = ${fmt(d.cutoff,4)}`} detail={`z = ${fmt(d.cutoffZ,4)}; percentile = ${pct(d.percentile)}`}/></Card>
   <Card><Title>Normal distribution · left tail</Title><NormalCurve mu={d.mu} se={d.se} lower={d.a} upper={d.a} mode="left"/><Muted style={{fontSize:11,marginTop:9}}>Shaded region: P(x̄ &lt; {d.a}) = {fmt(d.less)}</Muted><Divider/><Title>Normal distribution · interval</Title><NormalCurve mu={d.mu} se={d.se} lower={d.l} upper={d.u} mode="between"/><Muted style={{fontSize:11,marginTop:9}}>Shaded interval: {d.l} to {d.u}</Muted></Card>
   <Card><Title>Is a normal approximation appropriate?</Title><Muted>{d.approximate}</Muted></Card>
  </>:null}
  {r===5?<>
   <Card><Title>Mean estimation</Title><StatGrid><BigNumber label="Sample mean" value={fmt(d.meanX,2)}/><BigNumber label="Standard error" value={fmt(d.seMean,4)}/><BigNumber label="Margin of error" value={fmt(d.meMean,4)}/><BigNumber label="Minimum sample size" value={String(d.required)}/></StatGrid><Divider/><Formula title="Mean standard error" expression={`SE = s / √n = ${fmt(d.seMean,4)}`}/><Formula title="Margin of error" expression={`ME = z × SE = ${fmt(d.meMean,4)}`}/><Formula title="Sample-size requirement" expression={`n ≥ (z × s / ME)² → ${d.required}`}/></Card>
   <Card><Title>Proportion estimation</Title><StatGrid><BigNumber label="Point estimate p̂" value={pct(d.p)}/><BigNumber label="Proportion SE" value={fmt(d.seProp,4)}/><BigNumber label="Proportion margin" value={`${(100*d.meProp).toFixed(2)} pp`}/><BigNumber label="Mean ± margin" value={`${fmt(d.meanX,2)} ± ${fmt(d.meMean,2)}`}/></StatGrid><Divider/><Formula title="Proportion standard error" expression={`SE = √[p̂(1−p̂)/n] = ${fmt(d.seProp,4)}`}/><Formula title="Margin of error for p̂" expression={`z × SE = ${fmt(d.meProp,4)}`} detail={d.bestVariance?`Estimator with lower variance: ${d.bestVariance}`:undefined}/></Card>
  </>:null}
  {r===6?<>
   <Card><Title>Confidence interval overview</Title><StatGrid><BigNumber label="Sample mean" value={fmt(d.xbar,2)}/><BigNumber label="Mean standard error" value={fmt(d.seMean,4)}/><BigNumber label="Estimated proportion" value={pct(d.p)}/><BigNumber label="Proportion SE" value={fmt(d.seProp,4)}/></StatGrid><Divider/><Title>Mean confidence intervals</Title><ConfidencePlot intervals={d.intervals}/>{d.intervals.map((a:any)=><Formula key={a.level} title={`${a.level}% confidence interval`} expression={`${fmt(a.lo,2)} ≤ μ ≤ ${fmt(a.hi,2)}`} detail={`x̄ ± zSE; z = ${fmt(a.z,3)}`}/>)}</Card>
   <Card><Title>Proportion interval</Title><StatGrid><BigNumber label="Lower limit" value={pct(d.propLo)}/><BigNumber label="Upper limit" value={pct(d.propHi)}/></StatGrid><Divider/><Title>Claim evaluation</Title><Muted>{d.verdict}</Muted><Formula title="Threshold tested" expression={`${pct(d.threshold)} claimed vs ${pct(d.propLo)}–${pct(d.propHi)} interval`}/><Muted style={{marginTop:11,fontSize:11}}>Increasing the confidence level generally widens the interval. Confidence concerns the method’s long-run coverage, not a 95% probability assigned to the fixed population parameter.</Muted></Card>
  </>:null}
 </View>
}

const styles = StyleSheet.create({
 results: { gap: 12 },
 title: { ...T.label, fontSize: 17, lineHeight: 23, marginBottom: 12 },
 grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
 stat: { flexBasis: '46%', minWidth: 108, flexGrow: 1, backgroundColor: C.panel, borderRadius: 8, padding: 11, gap: 3 },
 statLabel: { fontSize: 12, lineHeight: 17 },
 statValue: { ...T.heading, color: C.ink, fontSize: 25, lineHeight: 29 },
 formulaRow: { paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line, gap: 4 },
 formula: { ...T.mono, fontSize: 13, lineHeight: 19, color: C.green },
 detail: { fontSize: 13, lineHeight: 18 },
 sampleRow: { flexDirection: 'row', gap: 9, paddingVertical: 9, borderBottomWidth: 1, borderColor: C.line },
 sampleValues: { ...T.mono, color: C.text, flex: 1, fontSize: 11 },
 sampleEstimates: { ...T.mono, color: C.green, fontSize: 11 },
});

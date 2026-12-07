export type Id = 1|2|3|4|5|6;
export type Field = {key: string; label: string; hint?: string; wide?: boolean; multi?: boolean; numeric?: boolean};
export type Activity = {id: Id; short: string; title: string; detail: string; chip: string; icon: string; tone: string; accent: string; fields: Field[]; defaults: Record<string,string>};
export const activities: Activity[] = [
  {
    id:1, short:'Joint probability', title:'Joint Probability Table', detail:'Turn count tables into meaningful probabilities.', chip:'LECTURE 06', icon:'grid-outline',tone:'#eaf0e4',accent:'#477745',
    fields:[
      {key:'table',label:'Frequency table (CSV)',hint:'First row: blank, column names. Other rows: category and counts.',multi:true,wide:true},
      {key:'row',label:'Selected row',hint:'Example: Laptop'},
      {key:'col',label:'Selected column',hint:'Example: CpE'},
    ],
    defaults:{table:',CpE,IT\nLaptop,54,66\nDesktop,30,22\nTablet,10,18',row:'Laptop',col:'CpE'},
  },
  {
    id:2, short:'Joint distribution',title:'Joint Probability Distribution',detail:'Explore marginals, expected values and independence.',chip:'LECTURE 06',icon:'apps-outline',tone:'#eaf0e4',accent:'#477745',
    fields:[
      {key:'table',label:'Distribution f(x,y) (CSV)',hint:'All cell probabilities must add to exactly 1.',multi:true,wide:true},
      {key:'queryX',label:'Selected X',numeric:true},{key:'queryY',label:'Selected Y',numeric:true},
      {key:'maxX',label:'P(X ≤ value)',numeric:true},{key:'minSum',label:'P(X + Y ≤ value)',numeric:true},
      {key:'firstPass',label:'P(Event A)',numeric:true},{key:'secondPass',label:'P(Event B)',numeric:true},
    ],
    defaults:{table:',0,1,2\n0,0.06,0.08,0.02\n1,0.10,0.18,0.06\n2,0.12,0.26,0.12',queryX:'2',queryY:'1',maxX:'1',minSum:'2',firstPass:'0.92',secondPass:'0.88'},
  },
  {
    id:3, short:'Sampling',title:'Sampling Distributions',detail:'Enumerate all samples and compare two estimators.',chip:'LECTURE 07',icon:'layers-outline',tone:'#e8eff4',accent:'#2368a5',
    fields:[
      {key:'population',label:'Population values',hint:'Separate numbers with commas or spaces.',wide:true},
      {key:'nA',label:'First sample size',numeric:true},{key:'nB',label:'Second sample size',numeric:true}
    ],
    defaults:{population:'2, 4, 6, 8, 10',nA:'2',nB:'3'},
  },
  {
    id:4, short:'Central Limit Theorem',title:'Central Limit Theorem',detail:'Find sampling probabilities and z-score cutoffs.',chip:'LECTURE 07',icon:'analytics-outline',tone:'#e8eff4',accent:'#2368a5',
    fields:[
      {key:'mu',label:'Population mean (μ)',numeric:true},{key:'sigma',label:'Population SD (σ)',numeric:true},
      {key:'n',label:'Sample size (n)',numeric:true},{key:'a',label:'Left-tail cutoff',numeric:true},
      {key:'b',label:'Right-tail cutoff',numeric:true},{key:'lower',label:'Interval lower',numeric:true},
      {key:'upper',label:'Interval upper',numeric:true},{key:'delta',label:'Within ± distance',numeric:true},
      {key:'percentile',label:'Cutoff percentile (0–1)',numeric:true},
    ],
    defaults:{mu:'48',sigma:'9',n:'36',a:'45',b:'50',lower:'46.5',upper:'49.5',delta:'1.5',percentile:'0.95'},
  },
  {
    id:5, short:'Point estimation',title:'Estimation & Margin of Error',detail:'Estimate means, proportions, and needed sample sizes.',chip:'LECTURE 08',icon:'locate-outline',tone:'#f3eddb',accent:'#84682e',
    fields:[
      {key:'mean',label:'Sample mean (x̄)',numeric:true},{key:'s',label:'Sample SD (s)',numeric:true},
      {key:'n',label:'Mean sample size',numeric:true},{key:'successes',label:'Successful responses',numeric:true},
      {key:'np',label:'Proportion sample size',numeric:true},{key:'z',label:'Confidence z-value',numeric:true},
      {key:'desired',label:'Target margin',numeric:true},{key:'varMean',label:'Variance of mean estimator',numeric:true},
      {key:'varMedian',label:'Variance of median estimator',numeric:true},
    ],
    defaults:{mean:'40.2',s:'1.6',n:'64',successes:'165',np:'250',z:'1.96',desired:'0.20',varMean:'1.333333',varMedian:'2.4'},
  },
  {
    id:6, short:'Confidence intervals',title:'Confidence Intervals',detail:'Construct intervals and examine a statistical claim.',chip:'LECTURE 08',icon:'git-compare-outline',tone:'#f3eddb',accent:'#84682e',
    fields:[
      {key:'xbar',label:'Sample mean (x̄)',numeric:true},{key:'s',label:'Sample SD (s)',numeric:true},
      {key:'n',label:'Mean sample size',numeric:true},{key:'levels',label:'Mean CI levels',hint:'Example: 90, 95, 99',wide:true},
      {key:'successes',label:'Successful responses',numeric:true},{key:'np',label:'Proportion sample size',numeric:true},
      {key:'propLevel',label:'Proportion CI (%)',numeric:true},{key:'threshold',label:'Claim threshold (0–1)',numeric:true},
    ],
    defaults:{xbar:'28.6',s:'3.2',n:'45',levels:'90, 95, 99',successes:'148',np:'400',propLevel:'95',threshold:'0.40'},
  }
];
export const findActivity = (v:number) => activities.find(x=>x.id===v);
export const presets = {
  4:{
    electricity:{label:'Electricity consumption',data:{mu:'48',sigma:'9',n:'36',a:'45',b:'50',lower:'46.5',upper:'49.5',delta:'1.5',percentile:'0.95'}},
    jeepney:{label:'Jeepney travel time',data:{mu:'35',sigma:'8',n:'64',a:'33.5',b:'36.5',lower:'33.5',upper:'36',delta:'1.5',percentile:'0.95'}}
  }
};

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import type {Id} from '@/lib/activities';

export type SavedResult = {key: string; activity: Id; inputs: Record<string,string>; result: any; createdAt: string};
type Context = {history: SavedResult[]; saveCalculation:(activity:Id,inputs:Record<string,string>,result:any)=>Promise<void>; clearHistory:()=>Promise<void>; hydrated:boolean};
const AppCtx = createContext<Context|undefined>(undefined);
const HISTORY_KEY='math14.lab.history.2';
export function AppProvider({children}:{children: React.ReactNode}) {
  const [history,setHistory]=useState<SavedResult[]>([]);
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>{let alive=true;(async()=>{try{
    const h=await AsyncStorage.getItem(HISTORY_KEY);
    if(!alive)return;
    if(h){const parsed=JSON.parse(h);if(Array.isArray(parsed))setHistory(parsed)}
  }catch(e){console.warn('Could not restore calculation history',e)}finally{if(alive)setHydrated(true)}})();return()=>{alive=false}},[]);
  const saveCalculation=useCallback(async(activity:Id,inputs:Record<string,string>,result:any)=>{
    // Keep history compact when enumeration creates thousands of samples.
    let snapshot=result;
    if(activity===3 && Array.isArray(result.bs)){
      snapshot={...result,totalA:result.as.length,totalB:result.bs.length,as:result.as.slice(0,30),bs:result.bs.slice(0,30),
        estA:{...result.estA,values:result.estA.values.slice(0,30)},
        estB:{...result.estB,values:result.estB.values.slice(0,30)},
        med:{...result.med,values:result.med.values.slice(0,30)}};
    } else if(activity===2 && Array.isArray(result.checks) && result.checks.length>30){snapshot={...result,checks:result.checks.slice(0,30)}}
    const entry:SavedResult={key:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,activity,inputs,result:snapshot,createdAt:new Date().toISOString()};
    setHistory(old=>{const next=[entry,...old].slice(0,30);AsyncStorage.setItem(HISTORY_KEY,JSON.stringify(next)).catch(console.warn);return next});
  },[]);
  const clearHistory=useCallback(async()=>{setHistory([]);await AsyncStorage.removeItem(HISTORY_KEY)},[]);
  return <AppCtx.Provider value={{history,saveCalculation,clearHistory,hydrated}}>{children}</AppCtx.Provider>
}
export function useApp(){const c=useContext(AppCtx);if(!c)throw Error('Missing AppProvider');return c}

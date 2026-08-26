'use client'

import {useEffect, useRef, useState} from 'react'

type Highlight = {comparing:[number,number]| null; swapping:[number,number]|null};
type Stats = {comparisons:number; writes:number; accesses:number};
type SortStatus = 'idle'|'running'|'paused'|'done';

const SPEED_PRESETS = {slow:200, medium:60, fast:10} as const;

function generateRandomArray(size:number):number[]{
  return Array.from({length:size},()=>Math.floor(Math.random()*100)+5)
}



function isSorted(arr:number[]):boolean{
  return arr.every((val,i)=> i===0 || arr[i-1]<=val);
}

class CancelledError extends Error {}

export default function Home() {
  const [originalArray] = useState<number[]>(()=>generateRandomArray(30))
  const [array, setArray] = useState<number[]>(originalArray)
  const [sorting,setSorting] = useState(false)
  const [status,setStatus] = useState<SortStatus>('idle')
  const [highlight,setHighlight]= useState<Highlight>({comparing:null,swapping:null})
  const [stats,setStats] = useState<Stats>({comparisons:0,writes:0,accesses:0})
  const [elapsed, setElapsed] = useState(0)
  const [delay,setDelay] = useState<number>(SPEED_PRESETS.medium)

  const pausedRef = useRef<boolean>(false);
  const runTokenRef = useRef(0);
  const resumeResolverRef = useRef<(()=>void) | null>(null);
  const startTimeRef = useRef<number>(0);
  const delayRef = useRef<number>(delay);

  useEffect(() => {
    delayRef.current = delay;
  }, [delay]);

  const maxValue = Math.max(...array,1)

  function sleep(ms:number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function gate(token:number){
    if(token !== runTokenRef.current) throw new CancelledError();
    if (pausedRef.current){
      await new Promise<void>((resolve) =>{
        resumeResolverRef.current = resolve;
      })
    }
    if (token !== runTokenRef.current) throw new CancelledError();
  }

  async function bubbleSort(token:number){
    // setSorting(true)
    // setStats({comparisons:0,writes:0,accesses:0})
    // startTimeRef.current = performance.now();
    // setElapsed(0);

    const a = [...array]
    let comparisons = 0;
    let writes = 0;
    let accesses = 0;

    for(let i=0;i<a.length;i++){
      for(let j=0;j<a.length-i-1;j++){
        await gate(token)

       setHighlight({comparing:[j,j+1],swapping:null})
       comparisons++;
       accesses+=2;
       setStats({comparisons,writes,accesses})
       setElapsed(performance.now() - startTimeRef.current);
       await sleep(delayRef.current || delay)


       if(a[j]>a[j+1]){
       [a[j], a[j+1]] = [a[j+1], a[j]]
        writes+=2;
        setStats({comparisons,writes,accesses})
        setHighlight({comparing:null,swapping:[j,j+1]})
        setArray([...a])
        await sleep(delayRef.current || delay)
       }
      }
      }
      setHighlight({comparing:null,swapping:null})
      setElapsed(performance.now() - startTimeRef.current);
      setStatus('done');

      if (!isSorted(a)){
        alert('Sort Validation failed! Array is not sorted correctly.')
      }
    }

    function resetRunState(){
      setStats({comparisons:0,writes:0,accesses:0})
      startTimeRef.current = performance.now();
      setElapsed(0);
      setArray([...originalArray])
    }

    function runFrom(token:number){
      bubbleSort(token).catch((err)=>{
        if(!(err instanceof CancelledError)) throw err;
      })
    }

    function handleStart(){
      const token = ++runTokenRef.current;
      pausedRef.current = false;
      setStatus('running');
      resetRunState();
      runFrom(token);
    }

    function handlePauseResume(){
      if(status === 'running'){
        pausedRef.current = true;
        setStatus('paused');
      }
      else if(status === 'paused'){
        pausedRef.current = false;
        setStatus('running');
        resumeResolverRef.current?.();
        resumeResolverRef.current = null;
      }
    }

    function handleStep(){
      pausedRef.current = true;
      if(status === 'idle' || status === 'done'){
        const token = ++runTokenRef.current;
        setStatus('paused')
        resetRunState();
        runFrom(token);
      }else{
        setStatus('paused')
        resumeResolverRef.current?.();
        resumeResolverRef.current = null;
      }
    }

    function handleRestart(){
      runTokenRef.current++;
      pausedRef.current = false;
      resumeResolverRef.current?.();
      resumeResolverRef.current = null;
      setStatus('idle');
      setArray([...originalArray]);
      setHighlight({comparing:null,swapping:null});
      setStats({comparisons:0,writes:0,accesses:0});
      setElapsed(0);
    }
  
    function barColor(index:number):string{
      if(highlight.swapping?.includes(index)) return 'bg-rose-500';
      if(highlight.comparing?.includes(index)) return 'bg-amber-400';
      return 'bg-sky-400';
    }

return(
  <main className='flex min-h-screen flex-col items-center justify-center bg-slate-900 p-4 sm:p-8'>


    <div className='flex flex-wrap justify-center gap-x-6 gap-y-1 text-xs text-slate-300 sm:text-sm'>
      <span>Comparisons: {stats.comparisons}</span>
      <span>Writes: {stats.writes}</span>
      <span>Accesses: {stats.accesses}</span>
      <span>Time: {(elapsed/1000).toFixed(2)}s</span>
    </div>


    <div className='flex h-[45vh] w-full max-w-4xl items-end gap-0.5 sm:h-96'>
      {array.map((value,i)=>(
        <div 
        key={i} 
        className={`min-w-0.5 flex-1 transition-colors ${barColor(i)}`} 
        style={{height:`${(value/maxValue)*100}%`}}/>
      ))}
    </div>
    <div className='flex flex-wrap items-center justify-center gap-3'>
      {status === 'idle' || status === 'done' ? (
      <button 
      onClick={handleStart}
      className='rounded bg-sky-800 px-4 py-2 text-white disabled:opacity-50 mt-9'
      >
      Start
      </button>
      ):
      (
      <button 
      onClick={handlePauseResume}
      className='rounded bg-sky-800 px-4 py-2 text-white disabled:opacity-50 mt-9'
      >
      {status === 'paused'? 'Resume' : 'Pause'}
      </button>
      )
      }
      <button 
      onClick={handleStep}
      className='rounded bg-slate-700 px-4 py-2 text-white disabled:opacity-50 mt-9'
      >
      Step
      </button>
      <button 
      onClick={handleRestart}
      className='rounded bg-slate-800 px-4 py-2 text-white disabled:opacity-50 mt-9'
      >
      Restart
      </button>
    </div>

    <div className='flex flex-wrap items-center justify-center gap-2 pt-7'>
      {(Object.keys(SPEED_PRESETS) as (keyof typeof SPEED_PRESETS)[]).map((preset)=>(
        <button
          key={preset}
          onClick={() => setDelay(SPEED_PRESETS[preset])}
          className={`rounded px-3 py-1 text-sm capitalize ${
              delay === SPEED_PRESETS[preset] ? 'bg-amber-400 text-slate-900' : 'bg-slate-700 text-white'
            }`}
        >
          {preset}
        </button>
      ))}
      <label className="flex items-center gap-2 text-sm text-slate-300">
          Custom:
          <input
            type="range"
            min={1}
            max={300}
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
            className="w-32"
          />
          <span>{delay}ms</span>
        </label>
    </div>
  </main>
);
}
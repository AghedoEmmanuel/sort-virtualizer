'use client'

import {useState,useRef} from 'react'

type Highlight = {comparing:[number,number]| null; swapping:[number,number]|null};
type Stats = {comparisons:number; writes:number; accesses:number};

function generateRandomArray(size:number):number[]{
  return Array.from({length:size},()=>Math.floor(Math.random()*100)+5)
}

function sleep(ms:number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isSorted(arr:number[]):boolean{
  return arr.every((val,i)=> i===0 || arr[i-1]<=val);
}

export default function Home() {
  const [array, setArray] = useState<number[]>(()=>generateRandomArray(30))
  const [sorting,setSorting] = useState(false)
  const [highlight,setHighlight]= useState<Highlight>({comparing:null,swapping:null})
  const [stats,setStats] = useState<Stats>({comparisons:0,writes:0,accesses:0})
  const [elapsed, setElapsed] = useState(0)
  const startTimeRef = useRef<number>(0);

  const maxValue = Math.max(...array,1)

  async function bubbleSort(){
    setSorting(true)
    setStats({comparisons:0,writes:0,accesses:0})
    startTimeRef.current = performance.now();
    setElapsed(0);

    const a = [...array]
    let comparisons = 0;
    let writes = 0;
    let accesses = 0;

    for(let i=0;i<a.length;i++){
      for(let j=0;j<a.length-i-1;j++){
       setHighlight({comparing:[j,j+1],swapping:null})
       comparisons++;
       accesses+=2;
       setStats({comparisons,writes,accesses})
       setElapsed(performance.now() - startTimeRef.current);
       await sleep(60)


       if(a[j]>a[j+1]){
       [a[j], a[j+1]] = [a[j+1], a[j]]
        writes+=2;
        setStats({comparisons,writes,accesses})
        setHighlight({comparing:null,swapping:[j,j+1]})
        setArray([...a])
        await sleep(60)
       }
      }
      }
      setHighlight({comparing:null,swapping:null})
      setElapsed(performance.now() - startTimeRef.current);
      setSorting(false);

      if (!isSorted(a)){
        alert('Sort Validation failed! Array is not sorted correctly.')
      }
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
    <button 
    onClick={bubbleSort}
    disabled={sorting} 
    className='rounded bg-sky-800 px-4 py-2 text-white disabled:opacity-50 mt-9'
    >
      {sorting ? 'Sorting...' : 'Sort'}
    </button>
  </main>
);
}
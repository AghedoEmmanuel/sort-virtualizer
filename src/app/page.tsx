'use client'

import {useState} from 'react'

function generateRandomArray(size:number):number[]{
  return Array.from({length:size},()=>Math.floor(Math.random()*100)+5)
}

function sleep(ms:number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default function Home() {
  const [array, setArray] = useState<number[]>(()=>generateRandomArray(30))
  const [sorting,setSorting] = useState(false)

  async function bubbleSort(){
    setSorting(true)
    const a = [...array]

    for(let i=0;i<a.length;i++){
      for(let j=0;j<a.length-i-1;j++){
       if(a[j]>a[j+1]){
       [a[j], a[j+1]] = [a[j+1], a[j]]
        setArray([...a])
        await sleep(50)
       }
      }
      }
      setSorting(false);
    }
  

return(
  <main className='flex min-h-screen flex-col items-center justify-center bg-slate-900 p-8'>
    <div className='flex h-80 items-end gap-1'>
      {array.map((value,i)=>(
        <div key={i} className='w-3 bg-sky-400' style={{height:`${value*3}px`}}/>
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
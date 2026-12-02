'use client';
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="grid min-h-[60vh] place-items-center"><div className="max-w-md rounded-2xl border border-stone-200 bg-white p-7 text-center shadow-sm"><div className="mx-auto mb-4 grid size-11 place-items-center rounded-full bg-red-50 text-xl">!</div><h1 className="text-xl font-bold">We couldn’t save that change</h1><p className="mt-2 text-sm leading-6 text-stone-500">Check the information and try again. A duplicate name, SKU, or an amount above the total may need to be corrected.</p><button onClick={reset} className="mt-5 bg-amber-700 text-white hover:bg-amber-800">Try again</button></div></div>;
}

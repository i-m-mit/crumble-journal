'use client';
import { useState } from 'react';

export function DeleteProduct({ id, action }: { id: string; action: (formData: FormData) => void }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) return <button type="button" onClick={() => setConfirming(true)} className="border border-red-300 text-red-700">Delete</button>;
  return <form action={action} className="contents"><input type="hidden" name="id" value={id} /><button className="bg-red-700 text-white hover:bg-red-800">Confirm delete</button><button type="button" onClick={() => setConfirming(false)} className="border border-stone-300 text-stone-700">Keep</button></form>;
}

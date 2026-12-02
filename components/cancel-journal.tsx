'use client';
import { useState } from 'react';

export function CancelJournal({ action }: { action: (formData: FormData) => void }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="border border-red-200 text-red-700 hover:bg-red-50">Cancel record</button>;
  return <form action={action} className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
    <p className="text-sm font-semibold text-red-900">Cancel this record?</p>
    <p className="mt-1 text-sm text-red-700">It will remain in the audit trail and be excluded from reports.</p>
    <label className="mt-3 grid gap-1 text-sm font-medium text-red-900">Reason
      <input required name="reason" className="border-red-200 bg-white" placeholder="Why is this being cancelled?" />
    </label>
    <div className="mt-3 flex gap-2"><button className="bg-red-700 text-white hover:bg-red-800">Confirm cancellation</button><button type="button" className="border border-stone-300 bg-white text-stone-700" onClick={() => setOpen(false)}>Keep record</button></div>
  </form>;
}

'use client';

import { useState } from 'react';

export function ResetAllRecords({
  action,
}: {
  action: (formData: FormData) => void;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="mt-4 border border-red-300 bg-white text-red-700 hover:bg-red-100"
      >
        Reset all records
      </button>
    );
  }

  return (
    <form action={action} className="mt-4 rounded-lg border border-red-200 bg-white p-4">
      <label className="text-red-950" htmlFor="reset-confirmation">
        Type <strong>RESET</strong> to permanently delete all records.
      </label>
      <div className="mt-3 flex flex-wrap gap-3">
        <input
          id="reset-confirmation"
          name="confirmation"
          required
          autoComplete="off"
          pattern="RESET"
          title="Type RESET to confirm"
          className="max-w-48"
        />
        <button className="bg-red-700 text-white hover:bg-red-800">
          Permanently reset
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

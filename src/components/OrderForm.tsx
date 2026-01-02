'use client';

import { FormEvent, useMemo, useState } from 'react';

interface OrderFormProps {
  onCreate: (payload: {
    name: string;
    theme: string;
    brief: string;
    quantity: number;
  }) => void;
}

const defaultThemes = [
  'Product Showcase',
  'Customer Testimonial',
  'Social Media Reel',
  'Training Module',
  'Event Recap',
];

export function OrderForm({ onCreate }: OrderFormProps) {
  const [name, setName] = useState('');
  const [theme, setTheme] = useState(defaultThemes[0] ?? '');
  const [brief, setBrief] = useState('');
  const [quantity, setQuantity] = useState(3);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDisabled = useMemo(() => {
    return name.trim().length === 0 || quantity <= 0 || isSubmitting;
  }, [isSubmitting, name, quantity]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDisabled) return;

    setIsSubmitting(true);
    onCreate({
      name: name.trim(),
      theme: theme.trim(),
      brief: brief.trim(),
      quantity,
    });
    setName('');
    setTheme(defaultThemes[0] ?? '');
    setBrief('');
    setQuantity(3);
    setIsSubmitting(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Create a new video order
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Define your batch. Videos will render sequentially until the order completes.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Order name
          </span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Spring launch bundle"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-inner outline-none ring-0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            required
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Template
          </span>
          <select
            value={theme}
            onChange={(event) => setTheme(event.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-inner outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {defaultThemes.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 md:col-span-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Creative brief
          </span>
          <textarea
            value={brief}
            onChange={(event) => setBrief(event.target.value)}
            rows={3}
            placeholder="Key talking points, product positioning, tone, CTA…"
            className="resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-inner outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Videos required
          </span>
          <input
            type="number"
            min={1}
            max={20}
            value={quantity}
            onChange={(event) =>
              setQuantity(Math.min(20, Math.max(1, Number(event.target.value))))}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-inner outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            required
          />
        </label>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isDisabled}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
        >
          {isSubmitting ? 'Scheduling…' : 'Schedule order'}
        </button>
      </div>
    </form>
  );
}

export default OrderForm;

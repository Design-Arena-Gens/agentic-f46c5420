'use client';

import clsx from 'clsx';
import { useMemo } from 'react';
import type { Order, OrderVideo } from '@/types/orders';

interface OrderCardProps {
  order: Order;
  isFocused?: boolean;
}

const statusColor: Record<OrderVideo['status'], string> = {
  queued:
    'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-transparent',
  processing:
    'bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/60 dark:text-indigo-200 dark:border-indigo-800/70',
  done:
    'bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-200 dark:border-emerald-800/70',
};

const statusLabel: Record<Order['status'], string> = {
  queued: 'Queued',
  processing: 'Rendering',
  completed: 'Delivered',
};

const statusBadgeColor: Record<Order['status'], string> = {
  queued:
    'bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700/60',
  processing:
    'bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-200 dark:border-indigo-700/60',
  completed:
    'bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700/60',
};

function formatTimestamp(timestamp?: number) {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(timestamp));
}

export function OrderCard({ order, isFocused = false }: OrderCardProps) {
  const completedVideos = useMemo(
    () => order.videos.filter((video) => video.status === 'done').length,
    [order.videos],
  );

  const progress = Math.round((completedVideos / order.videos.length) * 100);
  const lastLogs = useMemo(() => order.logs.slice(-3).reverse(), [order.logs]);

  return (
    <article
      className={clsx(
        'group rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900',
        isFocused && 'ring-2 ring-indigo-400',
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {order.name}
            </h3>
            <span
              className={clsx(
                'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
                statusBadgeColor[order.status],
              )}
            >
              {statusLabel[order.status]}
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Template: {order.theme} · Created {formatTimestamp(order.createdAt)}
            {order.completedAt
              ? ` · Delivered ${formatTimestamp(order.completedAt)}`
              : ''}
          </p>
        </div>
        <div className="text-right text-sm text-zinc-500 dark:text-zinc-400">
          <p>{completedVideos} of {order.videos.length} videos</p>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">
            {progress}% complete
          </p>
        </div>
      </header>

      {order.brief && (
        <p className="mt-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {order.brief}
        </p>
      )}

      <div className="mt-6 space-y-3">
        <div className="flex items-center justify-between text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          <span>Render queue</span>
          <span>Timeline</span>
        </div>
        <ol className="grid gap-2 md:grid-cols-2">
          {order.videos.map((video) => (
            <li
              key={video.id}
              className={clsx(
                'flex flex-col gap-1 rounded-xl px-4 py-3 text-sm shadow-sm transition group-hover:shadow-md',
                statusColor[video.status],
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{video.label}</span>
                <span className="text-xs uppercase tracking-wide">
                  {video.status === 'queued' && 'Queued'}
                  {video.status === 'processing' && 'Rendering'}
                  {video.status === 'done' && 'Rendered'}
                </span>
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-300">
                {video.status === 'queued' && 'Waiting for slot'}
                {video.status === 'processing' &&
                  `Started ${formatTimestamp(video.startedAt)}`}
                {video.status === 'done' &&
                  `Finished ${formatTimestamp(video.finishedAt)}`}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <section className="mt-6">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Activity
        </h4>
        <ul className="mt-2 space-y-2">
          {lastLogs.length === 0 && (
            <li className="text-sm text-zinc-500 dark:text-zinc-400">
              No events yet. Generation will log progress automatically.
            </li>
          )}
          {lastLogs.map((log) => (
            <li
              key={log.id}
              className="flex items-start justify-between gap-4 rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-600 shadow-inner dark:bg-zinc-800/70 dark:text-zinc-300"
            >
              <span>{log.message}</span>
              <span className="whitespace-nowrap text-xs text-zinc-400 dark:text-zinc-500">
                {formatTimestamp(log.timestamp)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export default OrderCard;

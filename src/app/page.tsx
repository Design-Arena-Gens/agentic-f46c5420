'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import OrderForm from '@/components/OrderForm';
import OrderCard from '@/components/OrderCard';
import type { ActivityLog, Order, OrderVideo } from '@/types/orders';

type QueueTask = {
  orderId: string;
  videoId: string;
};

const MIN_RENDER_TIME_MS = 2200;
const MAX_RENDER_TIME_MS = 5200;

const generateId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return Math.random().toString(36).slice(2);
};

const createLog = (message: string): ActivityLog => ({
  id: generateId(),
  message,
  timestamp: Date.now(),
});

const getVideoLabel = (order: Order, videoId: string) => {
  const found = order.videos.find((video) => video.id === videoId);
  if (found) return found.label;
  const index = order.videos.findIndex((video) => video.id === videoId);
  return index >= 0 ? `Video ${index + 1}` : 'Video';
};

const randomInRange = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [queue, setQueue] = useState<QueueTask[]>([]);
  const processingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const videosInProgress = useMemo(() => {
    const inProgress: { order: Order; video: OrderVideo }[] = [];
    orders.forEach((order) => {
      const video = order.videos.find((item) => item.status === 'processing');
      if (video) {
        inProgress.push({ order, video });
      }
    });
    return inProgress;
  }, [orders]);

  useEffect(() => {
    if (processingRef.current) return;
    if (queue.length === 0) return;

    const [task] = queue;
    processingRef.current = true;

    startTimeoutRef.current = setTimeout(() => {
      const startedAt = Date.now();

      setOrders((previous) =>
        previous.map((order) => {
          if (order.id !== task.orderId) return order;

          const label = getVideoLabel(order, task.videoId);

          return {
            ...order,
            status: order.status === 'completed' ? 'completed' : 'processing',
            videos: order.videos.map((video) =>
              video.id === task.videoId
                ? {
                    ...video,
                    status: 'processing' as const,
                    startedAt,
                  }
                : video,
          ),
            logs: [...order.logs, createLog(`Started rendering ${label}.`)],
          };
        }),
      );

      const duration = randomInRange(MIN_RENDER_TIME_MS, MAX_RENDER_TIME_MS);

      timeoutRef.current = setTimeout(() => {
        const finishedAt = Date.now();

        setOrders((previous) =>
          previous.map((order) => {
            if (order.id !== task.orderId) return order;

            const label = getVideoLabel(order, task.videoId);
            const updatedVideos = order.videos.map((video) =>
              video.id === task.videoId
                ? {
                    ...video,
                    status: 'done' as const,
                    finishedAt,
                  }
                : video,
          );

            const completedCount = updatedVideos.filter(
              (video) => video.status === 'done',
            ).length;

            const allComplete = completedCount === updatedVideos.length;

            const updatedLogs: ActivityLog[] = [
              ...order.logs,
              createLog(`Delivered ${label}.`),
            ];

            if (allComplete && order.status !== 'completed') {
              updatedLogs.push(createLog('Order completed.'));
            }

            return {
              ...order,
              status: allComplete ? 'completed' : 'processing',
              videos: updatedVideos,
              logs: updatedLogs,
              completedAt: allComplete ? finishedAt : order.completedAt,
            };
          }),
        );

        setQueue((previous) => previous.slice(1));
        processingRef.current = false;
        timeoutRef.current = null;
      }, duration);

      startTimeoutRef.current = null;
    }, 0);
  }, [queue]);

  useEffect(() => {
    return () => {
      if (startTimeoutRef.current) {
        clearTimeout(startTimeoutRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCreateOrder = (payload: {
    name: string;
    theme: string;
    brief: string;
    quantity: number;
  }) => {
    const createdAt = Date.now();
    const orderId = generateId();

    const videos: OrderVideo[] = Array.from(
      { length: payload.quantity },
      (_, index) => ({
        id: generateId(),
        label: `Video ${index + 1}`,
        status: 'queued',
      }),
    );

    const newOrder: Order = {
      id: orderId,
      name: payload.name,
      theme: payload.theme,
      brief: payload.brief,
      quantity: payload.quantity,
      createdAt,
      status: 'queued',
      videos,
      logs: [
        createLog(
          `Order created with ${payload.quantity} video${
            payload.quantity === 1 ? '' : 's'
          }.`,
        ),
      ],
    };

    const newTasks: QueueTask[] = videos.map((video) => ({
      orderId,
      videoId: video.id,
    }));

    setOrders((previous) => [...previous, newOrder]);
    setQueue((previous) => [...previous, ...newTasks]);
  };

  const statistics = useMemo(() => {
    const totalVideos = orders.reduce(
      (total, order) => total + order.videos.length,
      0,
    );
    const completedVideos = orders.reduce(
      (total, order) =>
        total + order.videos.filter((video) => video.status === 'done').length,
      0,
    );

    return {
      totalOrders: orders.length,
      activeOrders: orders.filter((order) => order.status !== 'completed')
        .length,
      completedVideos,
      totalVideos,
      queueSize: queue.length,
      pendingVideos: totalVideos - completedVideos,
    };
  }, [orders, queue]);

  const activeVideoKeys = useMemo(() => {
    return new Set(
      videosInProgress.map(
        ({ order, video }) => `${order.id}-${video.id}`,
      ),
    );
  }, [videosInProgress]);

  const queueWithDetails = useMemo(() => {
    return queue.map((task, index) => {
      const order = orders.find((item) => item.id === task.orderId);
      const video = order?.videos.find((item) => item.id === task.videoId);

      return {
        id: `${task.orderId}-${task.videoId}`,
        position: index + 1,
        orderName: order?.name ?? 'Order',
        videoLabel: video?.label ?? `Video ${index + 1}`,
        status:
          activeVideoKeys.has(`${task.orderId}-${task.videoId}`)
            ? 'Rendering now'
            : 'Queued',
      };
    });
  }, [activeVideoKeys, orders, queue]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => b.createdAt - a.createdAt),
    [orders],
  );

  const headline =
    statistics.totalOrders === 0
      ? 'Schedule your first order'
      : `${statistics.totalOrders} order${
          statistics.totalOrders === 1 ? '' : 's'
        } in the pipeline`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-100 pb-24 pt-16 dark:bg-gradient-to-br dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 md:px-10">
        <header className="space-y-4">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50 md:text-4xl">
              Autopilot Video Orders
            </h1>
            <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-300">
              Batch and process video deliveries automatically. Orders render
              sequentially, one video at a time, while you track progress and
              hand-offs in real time.
            </p>
          </div>
          <div className="grid gap-4 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm dark:border-indigo-900/50 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {headline}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {statistics.completedVideos} / {statistics.totalVideos} videos
                  delivered · {statistics.pendingVideos} remaining in queue
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200">
                  Active orders: {statistics.activeOrders}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 font-medium text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">
                  Queue length: {statistics.queueSize}
                </span>
              </div>
            </div>
            {videosInProgress.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200">
                {videosInProgress.map(({ order, video }) => (
                  <span key={video.id}>
                    Rendering <strong>{video.label}</strong> for{' '}
                    <strong>{order.name}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        <main className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <OrderForm onCreate={handleCreateOrder} />

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  Order tracker
                </h2>
                <span className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Sorted by most recent
                </span>
              </div>

              {sortedOrders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                  No orders yet. Create one to kick off automated rendering.
                </div>
              ) : (
                <div className="grid gap-6">
                  {sortedOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      isFocused={videosInProgress.some(
                        ({ order: activeOrder }) => activeOrder.id === order.id,
                      )}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  Render queue
                </h2>
                <span className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  FIFO · 1× concurrency
                </span>
              </div>
              <ol className="mt-4 space-y-3">
                {queueWithDetails.length === 0 ? (
                  <li className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-5 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                    Queue is empty. New orders will appear here automatically.
                  </li>
                ) : (
                  queueWithDetails.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-50">
                          {item.orderName}
                        </span>
                        <span className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                          {item.videoLabel}
                        </span>
                      </div>
                      <div className="text-right text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-300">
                        {item.status}
                      </div>
                    </li>
                  ))
                )}
              </ol>
            </section>

            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                Automation policy
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-zinc-600 dark:text-zinc-300">
                <li>• Videos render strictly one-by-one until an order completes.</li>
                <li>• Queue respects order submission time (FIFO).</li>
                <li>• Activity feed captures every milestone automatically.</li>
                <li>• Use the order brief to align scripts or content goals.</li>
              </ul>
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}

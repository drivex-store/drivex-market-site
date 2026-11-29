'use client';

// Variable Mapping: P -> messages, e -> searchParams, t -> pathname, o -> router, i -> subscribed, a -> shown
import { Suspense, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { usePageEnterAnimation } from '@/hooks/usePageEnterAnimation'; // NOTE: module id: 488463
import { toast } from '@/lib/toast'; // NOTE: module id: 846696

const messages = {
  newsletter: {
    title: "You're in. Welcome to the Annnimate newsletter.",
    description: "Expect one short email when there's something worth saying.",
  },
  kits: {
    title: "You're on the list.",
    description: "We'll let you know the moment the next Kit ships.",
  },
};

function ConfirmedToast() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const subscribed = searchParams?.get('subscribed') || null;
  const shown = useRef(false);

  usePageEnterAnimation(() => {
    if (!subscribed || shown.current) return;
    const message = messages[subscribed];
    if (!message) return;
    shown.current = true;
    toast.success(message.title, { description: message.description, duration: 8000 });
    const params = new URLSearchParams(searchParams.toString());
    params.delete('subscribed');
    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ''}`, { scroll: false });
  }, [subscribed, pathname], 'subscription-confirmed-toast', !!subscribed);

  return null;
}

// NOTE: module id: 830380
export function SubscriptionConfirmedToast() {
  return <Suspense fallback={null}><ConfirmedToast /></Suspense>;
}

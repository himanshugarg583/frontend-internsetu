"use client";

const SRC = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (res: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (res: { error: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (opts: RazorpayOptions) => RazorpayInstance;
  }
}

let loader: Promise<void> | null = null;

export function loadRazorpay(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Razorpay can only load in the browser"));
  if (window.Razorpay) return Promise.resolve();
  if (!loader) {
    loader = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        loader = null;
        reject(new Error("Could not load the payment gateway. Check your connection and try again."));
      };
      document.body.appendChild(s);
    });
  }
  return loader;
}

export type CheckoutOutcome = { status: "success"; response: RazorpaySuccess } | { status: "dismissed" } | { status: "failed"; message: string };

/** Opens Razorpay Checkout and resolves when the user pays, fails or closes the popup. */
export async function openRazorpayCheckout(opts: Omit<RazorpayOptions, "handler" | "modal">): Promise<CheckoutOutcome> {
  await loadRazorpay();
  return new Promise((resolve) => {
    let settled = false;
    const done = (o: CheckoutOutcome) => {
      if (!settled) {
        settled = true;
        resolve(o);
      }
    };
    // Checkout stays open after a failed attempt so the user can retry; report the failure only on close.
    let lastError: string | null = null;
    const rzp = new window.Razorpay!({
      ...opts,
      handler: (response) => done({ status: "success", response }),
      modal: { ondismiss: () => done(lastError ? { status: "failed", message: lastError } : { status: "dismissed" }) },
    });
    rzp.on("payment.failed", (r) => {
      lastError = r.error?.description ?? "Payment failed";
    });
    rzp.open();
  });
}

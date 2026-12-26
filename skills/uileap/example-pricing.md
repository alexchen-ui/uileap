# Choose a purchase option

Keep yearly and lifetime terms visible together. The server supplies an authoritative, formatted offer and validates its ID at checkout. After redirect, reload the signed-in membership from the server. Never grant access based on the returned URL. Install button.

~~~tsx
"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/uileap/free/button/button";
import css from "./pricing.module.css";

type Offer = { id: string; title: string; amount: string; terms: string };
export function Pricing({ offers, checkout }: {
  offers: Offer[];
  checkout: (id: string) => Promise<"cancelled" | "pending">;
}) {
  const [selection, choose] = useState<string | null>(null);
  const id = selection ?? offers[0]?.id;
  const [busy, pending] = useState(false);
  const [message, report] = useState("");
  const lock = useRef(false);
  const [waiting, wait] = useState(false);
  const current = offers.find(item => item.id === id);
  return <main className={css.page}>
    <h1>Choose a plan</h1>
    {offers.length === 0 ? <p>Plans are temporarily unavailable.</p> :
    <form onSubmit={async event => {
      event.preventDefault();
      if (!current || waiting || lock.current) return;
      lock.current = true;
      pending(true);
      report("Opening checkout…");
      try {
        const result = await checkout(current.id);
        if (result === "pending") {
          wait(true);
          report("Waiting for payment confirmation. Check your account.");
          return;
        }
        report("Checkout cancelled. You can choose another plan.");
      } catch {
        report("Could not start checkout. Try again.");
      } finally {
        pending(false);
      }
      lock.current = false;
    }}>
      <fieldset disabled={busy || waiting}>
        <legend>Billing options</legend>
        {offers.map(offer => <label key={offer.id}>
          <input type="radio" name="plan" value={offer.id} checked={offer.id === id}
            onChange={() => { choose(offer.id); report(""); }}/>
          <span>{offer.title} · {offer.amount}<small>{offer.terms}</small></span>
        </label>)}
      </fieldset>
      {current ? <p>Selected plan · {current.title} · {current.amount} · {current.terms}</p>
        : <p role="alert">This plan is unavailable. Choose another plan.</p>}
      <Button type="submit" loading={busy} disabled={!current || waiting}>
        Continue to checkout
      </Button>
    </form>}
    <p role="status">{message}</p>
    <a href="/account">View account</a>
  </main>;
}
~~~

~~~css
.page { max-inline-size: 38rem; margin-inline: auto; padding: 1rem; }
.page fieldset { min-inline-size: 0; border: 0; padding: 0; margin: 1rem 0; }
.page label { display: flex; gap: .75rem; padding-block: .875rem; }
.page small { display: block; margin-block-start: .25rem; }
.page span { overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
~~~

## Test the payment boundary

Wire checkout to a sandbox provider. Supply explicit renewal terms and currency. Navigate by arrows, cancel and switch plans. Simulate a rejected start and a pending payment. Disable resubmission until the server resolves a pending transaction. Give the server an idempotency key. If payment state is uncertain return pending and reconcile instead of opening a duplicate session. Confirm that the account link is valid for the host.

## Offer refresh contract

A delayed first response can select the initial offer. Once a visitor explicitly chooses a plan, removal of that ID leaves checkout unavailable until another plan is selected. Use versioned IDs for price changes. Keep the selected price and renewal terms visible at the action. The server owns currency, discounts, eligibility and entitlement.

| Provider response | Client action |
| --- | --- |
| Cancelled | Re-enable the form and keep the selected option |
| Failed before session creation | Offer another attempt with the same validated terms |
| Accepted or uncertain | Hold the lock and use the account route for reconciliation |
| Confirmed on server | Refresh the membership from an authenticated endpoint |

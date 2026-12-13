import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

const INFO_PAGES: Record<string, { title: string; subtitle: string; sections: { heading: string; body: string }[] }> = {
  about: {
    title: "About RentSphere",
    subtitle: "Don't Buy It. Just Rent It. Building the circular economy for everyday & commercial gear.",
    sections: [
      {
        heading: "Our Mission",
        body: "RentSphere connects individuals and businesses who need temporary access to high-value equipment with verified owners who want to monetize idle assets.",
      },
      {
        heading: "Why Rent?",
        body: "Renting eliminates upfront capital costs, storage headaches, and maintenance overhead while reducing manufacturing waste.",
      },
    ],
  },
  contact: {
    title: "Contact Us",
    subtitle: "Our support and partner success teams are available 7 days a week.",
    sections: [
      { heading: "Support Email", body: "support@rentsphere.io — Average response time under 2 hours." },
      { heading: "Headquarters", body: "540 Howard St, San Francisco, CA 94105" },
    ],
  },
  help: {
    title: "Help Center",
    subtitle: "Guides for booking rentals, managing security deposits, and listing equipment.",
    sections: [
      {
        heading: "How Security Deposits Work",
        body: "Security deposits are held safely during your rental period and released automatically once the owner marks the item returned and inspected.",
      },
      {
        heading: "Preventing Double Bookings",
        body: "Every booking checks real-time availability against existing reservations and owner-blocked dates before checkout.",
      },
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    subtitle: "Quick answers to common questions from renters and rental partners.",
    sections: [
      {
        heading: "Can I use one account to both rent and list items?",
        body: "Yes! Every RentSphere account gives you access to both the Renter Dashboard and the Owner Dashboard.",
      },
      {
        heading: "What payment methods are supported?",
        body: "We support Credit & Debit Cards, UPI, Net Banking, and Digital Wallets via Stripe and Razorpay.",
      },
      {
        heading: "What is the platform commission?",
        body: "Owners keep 90% of every rental subtotal (10% platform service fee), configurable by platform administration.",
      },
    ],
  },
  terms: {
    title: "Terms and Conditions",
    subtitle: "Marketplace guidelines for renters and equipment owners.",
    sections: [
      {
        heading: "Rental Responsibilities",
        body: "Renters agree to return items in the same functional condition received and abide by owner-specified rental conditions.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "How we protect your personal information and payment tokens.",
    sections: [
      {
        heading: "Payment Security",
        body: "RentSphere never stores raw credit card numbers or CVV codes. All transactions are tokenized through PCI-compliant payment gateways.",
      },
    ],
  },
  refund: {
    title: "Refund Policy",
    subtitle: "Transparent cancellation and deposit refund rules.",
    sections: [
      {
        heading: "Full Refunds",
        body: "If an owner declines a booking request or a booking is cancelled prior to pickup, 100% of the rental and security deposit is refunded automatically.",
      },
    ],
  },
};

export default async function InfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = INFO_PAGES[slug];
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/" className="text-xs font-semibold text-emerald-600 hover:underline">
        &larr; Back to Home
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{page.title}</h1>
      <p className="mt-2 text-sm text-slate-500">{page.subtitle}</p>

      <div className="mt-8 space-y-6">
        {page.sections.map((s) => (
          <div key={s.heading} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

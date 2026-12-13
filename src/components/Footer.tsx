import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white">
                Rent<span className="text-emerald-400">Sphere</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Don&apos;t Buy It. Just Rent It. A trusted multi-category rental
              marketplace connecting verified owners and renters nationwide.
            </p>
            <div className="mt-5 flex gap-3 text-xs font-medium text-slate-400">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 px-3 py-1.5 hover:border-slate-700 hover:text-white"
              >
                X / Twitter
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 px-3 py-1.5 hover:border-slate-700 hover:text-white"
              >
                Instagram
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-800 px-3 py-1.5 hover:border-slate-700 hover:text-white"
              >
                LinkedIn
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/explore" className="hover:text-emerald-400">
                  Explore Rentals
                </Link>
              </li>
              <li>
                <Link href="/categories/cameras-photography" className="hover:text-emerald-400">
                  Cameras &amp; Photography
                </Link>
              </li>
              <li>
                <Link href="/categories/cars-vehicles" className="hover:text-emerald-400">
                  Cars &amp; Vehicles
                </Link>
              </li>
              <li>
                <Link href="/categories/construction-equipment" className="hover:text-emerald-400">
                  Construction Equipment
                </Link>
              </li>
              <li>
                <Link href="/list-item" className="hover:text-emerald-400">
                  Become a Rental Partner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Company &amp; Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/info/about" className="hover:text-emerald-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/info/contact" className="hover:text-emerald-400">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/info/help" className="hover:text-emerald-400">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/info/faq" className="hover:text-emerald-400">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Legal &amp; Trust
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/info/terms" className="hover:text-emerald-400">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/info/privacy" className="hover:text-emerald-400">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/info/refund" className="hover:text-emerald-400">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} RentSphere Inc. All rights reserved.</p>
          <p>Protected deposits &bull; Verified owners &bull; Instant receipts</p>
        </div>
      </div>
    </footer>
  );
}

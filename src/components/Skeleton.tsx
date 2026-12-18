"use client";

import React, { useEffect, useRef, useState } from "react";

export type SkeletonTone = "light" | "dark";

export interface SkeletonProps {
  className?: string;
  tone?: SkeletonTone;
}

/**
 * Base animated skeleton block matching light (--paper) and dark (/admin) surfaces.
 */
export function Skeleton({ className = "", tone = "light" }: SkeletonProps) {
  const toneClasses =
    tone === "dark" ? "bg-[#222222]" : "bg-[#e5e2db]";

  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg ${toneClasses} ${className}`}
    />
  );
}

export interface SkeletonImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  tone?: SkeletonTone;
  skeletonClassName?: string;
}

/**
 * Image element that displays a skeleton placeholder over its relative container
 * until the image finishes loading (or errors), clearing immediately if cached.
 */
export function SkeletonImage({
  src,
  alt = "",
  className = "",
  tone = "light",
  skeletonClassName = "",
  onLoad,
  onError,
  ...rest
}: SkeletonImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState<boolean>(() => !src);

  useEffect(() => {
    if (!src) {
      setLoaded(true);
      return;
    }

    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete) {
      setLoaded(true);
      return;
    }

    setLoaded(false);
  }, [src]);

  return (
    <>
      {!loaded && (
        <Skeleton
          tone={tone}
          className={`absolute inset-0 w-full h-full rounded-none pointer-events-none z-10 ${skeletonClassName}`}
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          setLoaded(true);
          onError?.(e);
        }}
        className={`${className} transition-opacity duration-200 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        {...rest}
      />
    </>
  );
}

/**
 * Generic page-level route transition skeleton (src/app/loading.tsx).
 */
export function PageRouteSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10"
    >
      <div className="space-y-3 max-w-2xl">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-10 w-3/4 rounded-xl" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-sm"
          >
            <Skeleton className="h-52 w-full rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <div className="pt-2 flex justify-between items-center">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Loading skeleton matching /cart layout until CartContext localStorage hydrates.
 */
export function CartPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading quote cart"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-44 rounded-full" />
          <Skeleton className="h-9 w-64 rounded-xl" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-9 w-36 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex gap-4 items-start">
                <Skeleton className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-52" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-3.5 w-64" />
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-6 w-14 rounded-md" />
                    <Skeleton className="h-6 w-14 rounded-md" />
                    <Skeleton className="h-6 w-14 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-6 w-24 shrink-0" />
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <Skeleton className="h-8 w-32 rounded-xl" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
          <Skeleton className="h-6 w-40" />
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-100">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-6 w-28" />
            </div>
          </div>
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Loading skeleton matching /checkout layout until CartContext hydrates.
 */
export function CheckoutPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading checkout session"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8"
    >
      <div className="space-y-2 border-b border-slate-200 pb-5">
        <Skeleton className="h-3.5 w-32 rounded-full" />
        <Skeleton className="h-9 w-72 rounded-xl" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
          <Skeleton className="h-6 w-40" />
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
          <div className="space-y-2.5 pt-3 border-t border-slate-100">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-6 w-28" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Loading skeleton for /quote Active Quote Items while CartContext hydrates.
 */
export function QuoteItemsSkeleton() {
  return (
    <div role="status" aria-label="Loading saved quote items" className="space-y-4">
      {Array.from({ length: 2 }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
        >
          <div className="flex gap-3 items-start">
            <Skeleton className="w-16 h-20 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-36" />
              <div className="flex gap-1.5 pt-1">
                <Skeleton className="h-5 w-12 rounded-md" />
                <Skeleton className="h-5 w-12 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-5 w-20 shrink-0" />
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-slate-200/60">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Loading skeleton matching /design studio layout for Suspense fallback.
 */
export function DesignStudioSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Design Studio"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-36 rounded-full" />
          <Skeleton className="h-8 w-64 rounded-xl" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-24 rounded-xl" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>

      {/* Main 2-column / 3-column studio skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Canvas Area */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-44 rounded-2xl" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="w-full aspect-[600/680] rounded-3xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>
        </div>

        {/* Right Controls Area */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-4">
            <Skeleton className="h-5 w-44" />
            <div className="flex gap-3 overflow-hidden">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="w-40 h-44 rounded-2xl shrink-0" />
              ))}
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="w-8 h-8 rounded-full" />
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-4">
            <Skeleton className="h-5 w-40" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-3">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Dark-theme loading skeleton while checking admin authentication session.
 */
export function AdminAuthSkeleton() {
  return (
    <div
      role="status"
      aria-label="Checking admin authentication"
      className="min-h-screen bg-[#0D0D0D] flex flex-col justify-center items-center px-4 py-12"
    >
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-3">
          <Skeleton tone="dark" className="h-11 w-36 rounded-xl" />
          <Skeleton tone="dark" className="h-6 w-40" />
          <Skeleton tone="dark" className="h-3 w-48" />
        </div>

        <div className="bg-[#141414] border border-[#262626] rounded-3xl p-8 space-y-5">
          <div className="space-y-2">
            <Skeleton tone="dark" className="h-3 w-24" />
            <Skeleton tone="dark" className="h-11 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton tone="dark" className="h-3 w-20" />
            <Skeleton tone="dark" className="h-11 w-full rounded-xl" />
          </div>
          <Skeleton tone="dark" className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export type AdminSkeletonTab =
  | "overview"
  | "quotes"
  | "designs"
  | "enquiries"
  | "catalog"
  | "developer";

/**
 * Dark-theme loading skeleton tailored to each /admin dashboard tab while data loads.
 */
export function AdminTabSkeleton({ tab }: { tab: AdminSkeletonTab }) {
  if (tab === "overview") {
    return (
      <div role="status" aria-label="Loading dashboard overview" className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#141414] border border-[#242424] p-5 rounded-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <Skeleton tone="dark" className="h-3.5 w-24" />
                <Skeleton tone="dark" className="h-4 w-4 rounded" />
              </div>
              <Skeleton tone="dark" className="h-8 w-20" />
              <Skeleton tone="dark" className="h-3 w-40" />
            </div>
          ))}
        </div>

        <div className="bg-[#141414] border border-[#242424] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton tone="dark" className="h-4 w-44" />
            <Skeleton tone="dark" className="h-3.5 w-24" />
          </div>
          <div className="divide-y divide-[#242424]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between">
                <div className="space-y-1.5">
                  <Skeleton tone="dark" className="h-3.5 w-36" />
                  <Skeleton tone="dark" className="h-3 w-48" />
                </div>
                <div className="space-y-1.5 flex flex-col items-end">
                  <Skeleton tone="dark" className="h-4 w-20" />
                  <Skeleton tone="dark" className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === "designs") {
    return (
      <div role="status" aria-label="Loading studio designs" className="space-y-4">
        <Skeleton tone="dark" className="h-4 w-56" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#141414] border border-[#242424] rounded-2xl p-5 space-y-3"
            >
              <Skeleton tone="dark" className="w-full h-44 rounded-xl" />
              <Skeleton tone="dark" className="h-4 w-40" />
              <Skeleton tone="dark" className="h-3 w-28" />
              <Skeleton tone="dark" className="h-14 w-full rounded-xl" />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Skeleton tone="dark" className="h-9 rounded-xl" />
                <Skeleton tone="dark" className="h-9 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "catalog") {
    return (
      <div role="status" aria-label="Loading blanks catalog" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton tone="dark" className="h-4 w-64" />
            <Skeleton tone="dark" className="h-3 w-80 max-w-full" />
          </div>
          <Skeleton tone="dark" className="h-9 w-48 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#141414] border border-[#242424] rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <Skeleton tone="dark" className="h-3 w-28" />
                  <Skeleton tone="dark" className="h-5 w-52" />
                  <Skeleton tone="dark" className="h-3 w-40" />
                </div>
                <Skeleton tone="dark" className="h-7 w-24 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Skeleton tone="dark" className="h-36 rounded-xl" />
                <Skeleton tone="dark" className="h-36 rounded-xl" />
              </div>
              <div className="grid grid-cols-5 gap-1">
                {Array.from({ length: 5 }).map((__, tIdx) => (
                  <Skeleton key={tIdx} tone="dark" className="h-12 rounded-lg" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Quotes, Enquiries, or fallback list tabs
  return (
    <div role="status" aria-label={`Loading ${tab}`} className="space-y-4">
      <Skeleton tone="dark" className="h-4 w-48" />
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-[#141414] border border-[#242424] rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#242424]/80 pb-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton tone="dark" className="h-4 w-36" />
                  <Skeleton tone="dark" className="h-4 w-20 rounded-full" />
                </div>
                <Skeleton tone="dark" className="h-3 w-64 max-w-full" />
              </div>
              <Skeleton tone="dark" className="h-8 w-28 rounded-xl" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Skeleton tone="dark" className="h-14 rounded-xl" />
              <Skeleton tone="dark" className="h-14 rounded-xl" />
              <Skeleton tone="dark" className="h-14 rounded-xl" />
            </div>
            <Skeleton tone="dark" className="h-12 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

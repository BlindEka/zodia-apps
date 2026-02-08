"use client";

import { ReactNode, useId } from "react";

export function BigCard({ title, children }: { title: string; children?: ReactNode }) {
  const id = useId();

  return (
    <section
      className="flex flex-col items-center min-h-[50vh]
    max-h-[70vh] md:min-h-[60vh] md:max-h-[80vh]
    rounded-2xl bg-white shadow-xl
    border border-gray-200 p-4 md:p-6"
      aria-labelledby={id}
    >
      <h2 className="text-lg md:text-2xl text-center font-semibold capitalize" id={id}>
        {title}
      </h2>
      <div className="flex flex-1 flex-col w-full overflow-hidden">{children}</div>
    </section>
  );
}

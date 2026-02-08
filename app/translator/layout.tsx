import { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-y-6 md:gap-y-8 bg-gray-100">
      <header className="grid grid-cols-12 items-center w-full p-2 md:p-4 bg-white border-b-2 border-gray-200 shadow-sm">
        <h1 className="col-span-6 md:col-span-4 tracking-tight text-3xl text-blue-400 font-black">
          ZODIA Translator
        </h1>
      </header>

      <main className="flex flex-col w-full px-4 sm:px-6 md:px-8">{children}</main>
    </div>
  );
}

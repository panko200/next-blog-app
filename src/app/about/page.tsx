"use client";
import Image from "next/image";

const Page: React.FC = () => {
  return (
    <main>
      <h1 className="mb-5 text-2xl font-extrabold text-amber-950">About</h1>

      <div className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-2 shadow-sm">
        <div className="rounded-xl border-2 border-dashed border-amber-200/90 p-6 text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <Image
              src="/images/meIcon.png"
              alt="イヤホン (panko200) のアバター"
              width={350}
              height={350}
              preload
              className="h-auto w-48 rounded-full border-4 border-amber-300 bg-amber-50 p-1.5 shadow-sm md:w-56"
            />
          </div>

          <h2 className="mb-4 text-xl font-extrabold text-amber-950">
            イヤホン (panko200)
          </h2>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="https://github.com/panko200"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-amber-300 bg-amber-50 px-5 py-1.5 text-sm font-bold text-amber-950 transition-colors hover:bg-amber-100"
            >
              GitHub ↗
            </a>
            <a
              href="https://x.com/Panko200"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-emerald-600/30 bg-emerald-50 px-5 py-1.5 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100"
            >
              X ↗
            </a>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Page;

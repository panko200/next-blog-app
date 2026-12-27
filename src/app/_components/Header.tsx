"use client";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMugHot } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";

const Header: React.FC = () => {
  return (
    <header className="border-b border-amber-200 bg-[#fffdf9]/90 backdrop-blur-sm">
      <div
        className={cn(
          "mx-auto max-w-3xl px-4 py-3",
          "flex flex-wrap items-center justify-between gap-2",
        )}
      >
        <Link
          href="/"
          className="flex items-center text-xl font-extrabold tracking-tight text-amber-900"
        >
          <FontAwesomeIcon icon={faMugHot} className="mr-2 text-amber-700" />
          CafeNote
        </Link>

        <nav className="flex items-center gap-4 text-sm font-bold text-amber-900/80">
          <Link href="/" className="hover:text-emerald-700">
            Articles
          </Link>
          <Link href="/about" className="hover:text-emerald-700">
            About
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;

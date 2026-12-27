"use client";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  const links = [
    { href: "/admin/posts", label: "投稿記事管理 (/admin/posts)" },
    {
      href: "/admin/posts/new",
      label: "投稿記事の新規作成 (/admin/posts/new)",
    },
    { href: "/admin/categories", label: "カテゴリ管理 (/admin/categories)" },
    {
      href: "/admin/categories/new",
      label: "カテゴリの新規作成 (/admin/categories/new)",
    },
  ];

  return (
    <main>
      <h1 className="mb-4 text-2xl font-extrabold text-amber-950">
        管理者用機能の一覧
      </h1>
      <div className="space-y-2.5 rounded-2xl border border-amber-200 bg-[#fffdf9] p-5 shadow-sm">
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center rounded-xl border border-amber-200/80 bg-amber-50/50 px-4 py-3 font-bold text-amber-950 transition-colors hover:bg-amber-100"
          >
            <FontAwesomeIcon
              icon={faArrowRight}
              className="mr-3 text-emerald-700"
            />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </main>
  );
};

export default Page;

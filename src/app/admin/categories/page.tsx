"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faPenToSquare,
  faTrash,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Category } from "@/app/_types/Category";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const getCategories = async (): Promise<Category[]> => {
  const res = await fetch("/api/categories", { cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
  const data = (await res.json()) as CategoryApiResponse[];
  return data.map(({ id, name }) => ({ id, name }));
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
        setFetchErrorMsg(null);
      } catch (error) {
        setCategories(null);
        setFetchErrorMsg(
          error instanceof Error
            ? `カテゴリの取得に失敗しました: ${error.message}`
            : "カテゴリの取得に失敗しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`カテゴリ「${category.name}」を本当に削除しますか？`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリの削除に失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-amber-800/70">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!categories) {
    return <div className="text-rose-600">{fetchErrorMsg}</div>;
  }

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <main>
      <div className="mb-6 flex gap-2">
        <Link
          href="/admin/posts"
          className="rounded-full bg-amber-100/80 px-4 py-1.5 text-sm font-bold text-amber-900/70 hover:bg-amber-200/70"
        >
          投稿記事管理
        </Link>
        <Link
          href="/admin/categories"
          className="rounded-full bg-amber-800 px-4 py-1.5 text-sm font-bold text-white shadow-sm"
        >
          カテゴリ管理
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-amber-950">
          カテゴリ管理
          <span className="ml-2 text-sm font-normal text-amber-800/60">
            ({filteredCategories.length}件)
          </span>
        </h1>
        <Link
          href="/admin/categories/new"
          className={cn(
            "inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold shadow-sm",
            "bg-emerald-700 text-white hover:bg-emerald-800",
          )}
        >
          <FontAwesomeIcon icon={faPlus} className="mr-1.5" />
          新規作成
        </Link>
      </div>

      <div className="relative mb-4">
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-amber-700/50"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="カテゴリ名で検索..."
          className="w-full rounded-xl border border-amber-200 bg-[#fffdf9] py-2 pr-4 pl-10 text-sm shadow-sm focus:border-amber-500 focus:outline-none"
        />
      </div>

      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-6 text-center text-sm text-amber-800/60">
          該当するカテゴリはありません。
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-2xl border border-amber-200 bg-[#fffdf9] px-5 py-3 shadow-sm"
            >
              <Link
                href={`/admin/categories/${category.id}`}
                className="font-bold text-amber-950 hover:text-emerald-700 hover:underline"
              >
                # {category.name}
              </Link>
              <div className="flex space-x-2">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="mr-1" />
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  className="inline-flex items-center rounded-full bg-rose-500 px-3.5 py-1 text-xs font-bold text-white hover:bg-rose-600"
                >
                  <FontAwesomeIcon icon={faTrash} className="mr-1" />
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="flex items-center rounded-2xl border border-amber-200 bg-[#fffdf9] px-8 py-4 shadow-lg">
            <FontAwesomeIcon
              icon={faSpinner}
              className="mr-2 animate-spin text-amber-700"
            />
            <div className="text-sm font-bold text-amber-900">処理中...</div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;

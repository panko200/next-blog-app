"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Category } from "@/app/_types/Category";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

// ▼ データ取得だけ行う関数をコンポーネントの外に出す（中で setState しない）
const getCategories = async (): Promise<Category[]> => {
  const res = await fetch("/api/categories", { cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
  const data = (await res.json()) as CategoryApiResponse[];
  return data.map(({ id, name }) => ({ id, name }));
};

// カテゴリの一覧ページ
const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);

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

  // 「削除」ボタン押下時の処理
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
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!categories) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main>
      <div className="mb-4 flex items-center justify-between">
        <div className="text-2xl font-bold">カテゴリの一覧</div>
        <Link
          href="/admin/categories/new"
          className={cn(
            "rounded-md px-4 py-1.5 text-sm font-bold",
            "bg-indigo-500 text-white hover:bg-indigo-600",
          )}
        >
          新規作成
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="text-gray-500">
          （カテゴリは1個も作成されていません）
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-md border border-slate-300 px-4 py-2"
            >
              <Link
                href={`/admin/categories/${category.id}`}
                className="font-bold text-slate-700 hover:underline"
              >
                {category.name}
              </Link>
              <div className="flex space-x-2">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className={cn(
                    "rounded-md px-3 py-1 text-sm font-bold",
                    "bg-indigo-500 text-white hover:bg-indigo-600",
                  )}
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  className={cn(
                    "rounded-md px-3 py-1 text-sm font-bold",
                    "bg-red-500 text-white hover:bg-red-600",
                  )}
                >
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="flex items-center rounded-lg bg-white px-8 py-4 shadow-lg">
            <FontAwesomeIcon
              icon={faSpinner}
              className="mr-2 animate-spin text-gray-500"
            />
            <div className="flex items-center text-gray-500">処理中...</div>
          </div>
        </div>
      )}
    </main>
  );
};

export default Page;

"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTriangleExclamation,
  faArrowLeft,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import { Category } from "@/app/_types/Category";
import Link from "next/link";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const getCategories = async (): Promise<Category[]> => {
  const res = await fetch("/api/categories", { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  const data = (await res.json()) as CategoryApiResponse[];
  return data.map(({ id, name }) => ({ id, name }));
};

// カテゴリの編集・削除のページ
const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryNameError, setNewCategoryNameError] = useState("");

  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [categories, setCategories] = useState<Category[] | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
        setFetchErrorMsg(null);
      } catch (error: unknown) {
        setCategories(null);
        setFetchErrorMsg(
          error instanceof Error
            ? error.message
            : "カテゴリの取得に失敗しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const currentCategoryName = categories?.find(
    (category) => category.id === id,
  )?.name;

  const isValidCategoryName = (name: string): string => {
    if (name.length < 2 || name.length > 16) {
      return "2文字以上16文字以内で入力してください。";
    }
    if (categories && categories.some((c) => c.name === name)) {
      return "同じ名前のカテゴリが既に存在します。";
    }
    return "";
  };

  const updateNewCategoryName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCategoryNameError(isValidCategoryName(e.target.value));
    setNewCategoryName(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: newCategoryName }),
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }

      setNewCategoryName("");
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリのPUTリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `カテゴリ「${currentCategoryName}」を本当に削除しますか？`,
      )
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      router.replace("/admin/categories");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリのDELETEリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-amber-900">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!categories) {
    return (
      <div className="rounded-xl bg-rose-100 p-4 font-bold text-rose-700">
        {fetchErrorMsg}
      </div>
    );
  }

  if (currentCategoryName === undefined) {
    return (
      <div className="rounded-xl bg-rose-100 p-4 font-bold text-rose-700">
        指定された id のカテゴリは存在しません。
      </div>
    );
  }

  return (
    <main>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-amber-950">
          カテゴリの編集・削除
        </h1>
        <Link
          href="/admin/categories"
          className="inline-flex items-center rounded-full border border-amber-300 bg-[#fffdf9] px-3.5 py-1 text-xs font-bold text-amber-900 shadow-sm hover:bg-amber-100"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-1" />
          一覧に戻る
        </Link>
      </div>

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

      <div className="mb-6 rounded-2xl border border-amber-200 bg-[#fffdf9] p-2 shadow-sm">
        <form
          onSubmit={handleSubmit}
          className={cn(
            "space-y-5 rounded-xl border-2 border-dashed border-amber-200/90 p-5",
            isSubmitting && "opacity-50",
          )}
        >
          <div className="space-y-1.5">
            <div className="block text-sm font-bold text-amber-950">
              現在のカテゴリの名前
            </div>
            <div className="inline-block rounded-full bg-emerald-100/80 px-3.5 py-1 text-sm font-bold text-emerald-900">
              # {currentCategoryName}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="name"
              className="block text-sm font-bold text-amber-950"
            >
              新しいカテゴリの名前
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="w-full rounded-xl border border-amber-300 bg-[#f7efe2] px-3.5 py-2 text-sm text-[#43302b] placeholder:text-amber-800/40 focus:border-amber-600 focus:bg-white focus:outline-none"
              placeholder="新しいカテゴリの名前を記入してください"
              value={newCategoryName}
              onChange={updateNewCategoryName}
              autoComplete="off"
              required
            />
            {newCategoryNameError && (
              <div className="flex items-center space-x-1 text-xs font-bold text-rose-600">
                <FontAwesomeIcon
                  icon={faTriangleExclamation}
                  className="mr-0.5"
                />
                <div>{newCategoryNameError}</div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 border-t border-amber-100 pt-3">
            <button
              type="submit"
              className={cn(
                "rounded-full px-6 py-2 text-sm font-bold shadow-sm",
                "bg-emerald-700 text-white hover:bg-emerald-800",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
              disabled={
                isSubmitting ||
                newCategoryNameError !== "" ||
                newCategoryName === ""
              }
            >
              カテゴリの名前を変更
            </button>

            <button
              type="button"
              className={cn(
                "inline-flex items-center rounded-full px-5 py-2 text-sm font-bold shadow-sm",
                "bg-rose-500 text-white hover:bg-rose-600",
              )}
              onClick={handleDelete}
            >
              <FontAwesomeIcon icon={faTrash} className="mr-1" />
              削除
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-5 shadow-sm">
        <h2 className="mb-2 text-lg font-extrabold text-amber-950">
          既存のカテゴリの一覧
        </h2>
        {categories.length === 0 ? (
          <div className="text-sm text-amber-800/60">
            （カテゴリは1個も作成されていません）
          </div>
        ) : (
          <div>
            <div className="mb-3 text-xs text-amber-800/70">
              クリックすると各カテゴリの名前編集・削除画面に移動します。
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/admin/categories/${category.id}`}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm font-bold transition-colors",
                    currentCategoryName === category.name
                      ? "border-emerald-600 bg-emerald-100 text-emerald-900"
                      : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
                  )}
                >
                  # {category.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default Page;

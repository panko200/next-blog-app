"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import DOMPurify from "isomorphic-dompurify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faPenToSquare,
  faTrash,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Post } from "@/app/_types/Post";

const getPosts = async (): Promise<Post[]> => {
  const res = await fetch("/api/posts", { cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
  return (await res.json()) as Post[];
};

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await getPosts();
        setPosts(data);
        setFetchErrorMsg(null);
      } catch (error) {
        setPosts(null);
        setFetchErrorMsg(
          error instanceof Error
            ? `投稿記事の取得に失敗しました: ${error.message}`
            : "投稿記事の取得に失敗しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleDelete = async (post: Post) => {
    if (!window.confirm(`投稿記事「${post.title}」を本当に削除しますか？`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const data = await getPosts();
      setPosts(data);
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事の削除に失敗しました\n${error.message}`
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

  if (!posts) {
    return <div className="text-rose-600">{fetchErrorMsg}</div>;
  }

  const allCategoryNames = Array.from(
    new Set(posts.flatMap((p) => p.categories.map((c) => c.category.name))),
  );

  const filteredPosts = posts.filter((post) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q === "" ||
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q);
    const matchesCategory =
      selectedCategory === "ALL" ||
      post.categories.some((c) => c.category.name === selectedCategory);
    return matchesQuery && matchesCategory;
  });

  const dtFmt = "YYYY-MM-DD";

  return (
    <main>
      <div className="mb-6 flex gap-2">
        <Link
          href="/admin/posts"
          className="rounded-full bg-amber-800 px-4 py-1.5 text-sm font-bold text-white shadow-sm"
        >
          投稿記事管理
        </Link>
        <Link
          href="/admin/categories"
          className="rounded-full bg-amber-100/80 px-4 py-1.5 text-sm font-bold text-amber-900/70 hover:bg-amber-200/70"
        >
          カテゴリ管理
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-amber-950">
          投稿記事管理
          <span className="ml-2 text-sm font-normal text-amber-800/60">
            ({filteredPosts.length}件)
          </span>
        </h1>
        <Link
          href="/admin/posts/new"
          className={cn(
            "inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold shadow-sm",
            "bg-emerald-700 text-white hover:bg-emerald-800",
          )}
        >
          <FontAwesomeIcon icon={faPlus} className="mr-1.5" />
          新規作成
        </Link>
      </div>

      <div className="mb-4 space-y-2.5">
        <div className="relative">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute top-1/2 left-3.5 -translate-y-1/2 text-amber-700/50"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="タイトル・本文で検索..."
            className="w-full rounded-xl border border-amber-200 bg-[#fffdf9] py-2 pr-4 pl-10 text-sm shadow-sm focus:border-amber-500 focus:outline-none"
          />
        </div>
        {allCategoryNames.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                selectedCategory === "ALL"
                  ? "bg-amber-800 text-white"
                  : "border border-amber-200 bg-[#fffdf9] text-amber-900/70 hover:bg-amber-100",
              )}
            >
              すべて
            </button>
            {allCategoryNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedCategory(name)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold transition-colors",
                  selectedCategory === name
                    ? "bg-amber-800 text-white"
                    : "border border-amber-200 bg-[#fffdf9] text-amber-900/70 hover:bg-amber-100",
                )}
              >
                #{name}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-6 text-center text-sm text-amber-800/60">
          該当する投稿記事はありません。
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => {
            const safeHTML = DOMPurify.sanitize(post.content, {
              ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br"],
            });
            return (
              <div
                key={post.id}
                className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-5 shadow-sm"
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <time className="text-xs font-medium text-amber-800/60">
                    {dayjs(post.createdAt).format(dtFmt)}
                  </time>
                  <div className="flex flex-wrap gap-1.5">
                    {post.categories.map(({ category }) => (
                      <span
                        key={category.id}
                        className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-bold text-emerald-800"
                      >
                        #{category.name}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/admin/posts/${post.id}`}
                  className="mb-1 block text-lg font-bold text-amber-950 hover:text-emerald-700 hover:underline"
                >
                  {post.title}
                </Link>
                <div
                  className="mb-3 line-clamp-2 text-sm text-[#6b5349]"
                  dangerouslySetInnerHTML={{ __html: safeHTML }}
                />

                <div className="flex justify-end space-x-2 border-t border-amber-100 pt-3">
                  <Link
                    href={`/posts/${post.id}`}
                    className="rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
                  >
                    記事を見る
                  </Link>
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="inline-flex items-center rounded-full bg-emerald-700 px-3.5 py-1 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <FontAwesomeIcon icon={faPenToSquare} className="mr-1" />
                    編集
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="inline-flex items-center rounded-full bg-rose-500 px-3.5 py-1 text-xs font-bold text-white hover:bg-rose-600"
                  >
                    <FontAwesomeIcon icon={faTrash} className="mr-1" />
                    削除
                  </button>
                </div>
              </div>
            );
          })}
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

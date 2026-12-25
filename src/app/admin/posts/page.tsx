"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import DOMPurify from "isomorphic-dompurify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import type { Post } from "@/app/_types/Post";

// ▼ データ取得だけ行う関数をコンポーネントの外に出す（中で setState しない）
const getPosts = async (): Promise<Post[]> => {
  const res = await fetch("/api/posts", { cache: "no-store" });
  if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
  return (await res.json()) as Post[];
};

// 投稿記事の一覧ページ（管理用）
const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);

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

  // 「削除」ボタン押下時の処理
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
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!posts) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  const dtFmt = "YYYY-MM-DD";

  return (
    <main>
      <div className="mb-4 flex items-center justify-between">
        <div className="text-2xl font-bold">投稿記事の一覧</div>
        <Link
          href="/admin/posts/new"
          className={cn(
            "rounded-md px-4 py-1.5 text-sm font-bold",
            "bg-indigo-500 text-white hover:bg-indigo-600",
          )}
        >
          新規作成
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="text-gray-500">
          （投稿記事は1件も作成されていません）
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const safeHTML = DOMPurify.sanitize(post.content, {
              ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br"],
            });
            return (
              <div
                key={post.id}
                className="rounded-md border border-slate-400 p-3"
              >
                <div className="mb-1 flex items-center justify-between">
                  <div className="text-sm text-slate-500">
                    {dayjs(post.createdAt).format(dtFmt)}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {post.categories.map(({ category }) => (
                      <div
                        key={category.id}
                        className={cn(
                          "rounded-md px-2 py-0.5",
                          "text-xs font-bold",
                          "border border-slate-400 text-slate-500",
                        )}
                      >
                        {category.name}
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/admin/posts/${post.id}`}
                  className="mb-1 block text-lg font-semibold hover:underline"
                >
                  {post.title}
                </Link>
                <div
                  className="mb-3 line-clamp-2 text-sm text-slate-600"
                  dangerouslySetInnerHTML={{ __html: safeHTML }}
                />

                <div className="flex justify-end space-x-2">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className={cn(
                      "rounded-md px-3 py-1 text-sm font-bold",
                      "bg-indigo-500 text-white hover:bg-indigo-600",
                    )}
                  >
                    編集
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className={cn(
                      "rounded-md px-3 py-1 text-sm font-bold",
                      "bg-red-500 text-white hover:bg-red-600",
                    )}
                  >
                    削除
                  </button>
                </div>
              </div>
            );
          })}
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

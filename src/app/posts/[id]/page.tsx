"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import dayjs from "dayjs";
import { cn } from "cn";
import type { Post } from "@/app/_types/Post";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";

import DOMPurify from "isomorphic-dompurify";

// 投稿記事の詳細表示 /posts/[id]
const Page: React.FC = () => {
  const [post, setPost] = useState<Post | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const { id } = useParams() as { id: string };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const requestUrl = `/api/posts/${id}`;
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("指定idの投稿の取得に失敗しました。");
        }
        const data = await response.json();
        setPost(data as Post);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };
    fetchPost();
  }, [id]);

  if (fetchError) {
    return (
      <div className="rounded-xl bg-rose-100 p-4 font-bold text-rose-700">
        {fetchError}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-amber-900">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  const dtFmt = "YYYY-MM-DD";

  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main>
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center rounded-full border border-amber-300 bg-[#fffdf9] px-3.5 py-1 text-xs font-bold text-amber-900 shadow-sm hover:bg-amber-100"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-1" />
          記事一覧に戻る
        </Link>
      </div>

      <article className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-6 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <time className="text-xs font-medium text-amber-800/60">
            {dayjs(post.createdAt).format(dtFmt)}
          </time>
          <div className="flex flex-wrap gap-1.5">
            {post.categories.map(({ category }) => (
              <span
                key={category.id}
                className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-bold text-emerald-800"
              >
                # {category.name}
              </span>
            ))}
          </div>
        </div>

        <h1 className="mb-4 text-2xl font-extrabold text-amber-950">
          {post.title}
        </h1>

        <div className="mb-5">
          <Image
            src={post.coverImageURL}
            alt={post.title}
            width={1024}
            height={768}
            preload
            className="h-auto w-full rounded-xl border border-amber-200/80"
          />
        </div>

        <div
          className={cn(
            "text-base leading-relaxed text-[#43302b]",
            "[&_b]:font-bold [&_i]:italic [&_p]:mb-3 [&_strong]:font-bold [&_u]:underline",
          )}
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </article>
    </main>
  );
};

export default Page;

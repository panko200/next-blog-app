"use client";
import type { Post } from "@/app/_types/Post";
import dayjs from "dayjs";
import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";

type Props = {
  post: Post;
};

const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const dtFmt = "YYYY-MM-DD";
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br"],
  });
  return (
    <article className="rounded-2xl border border-amber-200 bg-[#fffdf9] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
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
      <Link href={`/posts/${post.id}`} className="block">
        <h2 className="mb-1.5 text-lg font-bold text-amber-950 hover:text-emerald-700">
          {post.title}
        </h2>
        <div
          className="line-clamp-3 text-sm leading-relaxed text-[#6b5349]"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </Link>
    </article>
  );
};

export default PostSummary;

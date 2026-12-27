"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTriangleExclamation,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
};

const SAMPLE_IMAGES = [
  {
    label: "サンプル画像 (赤)",
    url: "https://w1980.blob.core.windows.net/pg3/cover-img-red.jpg",
  },
  {
    label: "サンプル画像 (緑)",
    url: "https://w1980.blob.core.windows.net/pg3/cover-img-green.jpg",
  },
];

const Page: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");
  const [imageError, setImageError] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const router = useRouter();

  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories", {
          method: "GET",
          cache: "no-store",
        });

        if (!res.ok) {
          setCheckableCategories(null);
          throw new Error(`${res.status}: ${res.statusText}`);
        }

        const apiResBody = (await res.json()) as CategoryApiResponse[];
        setCheckableCategories(
          apiResBody.map((body) => ({
            id: body.id,
            name: body.name,
            isSelect: false,
          })),
        );
      } catch (error) {
        const errorMsg =
          error instanceof Error
            ? `カテゴリの一覧のフェッチに失敗しました: ${error.message}`
            : `予期せぬエラーが発生しました ${error}`;
        console.error(errorMsg);
        setFetchErrorMsg(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const insertTag = (openTag: string, closeTag = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = newContent.slice(start, end);
    const inserted = `${openTag}${selectedText}${closeTag}`;

    const nextContent =
      newContent.slice(0, start) + inserted + newContent.slice(end);
    setNewContent(nextContent);

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorPos = selectedText
        ? start + inserted.length
        : start + openTag.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      insertTag("<br/>\n");
    }
  };

  const handleCoverImageURLChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setNewCoverImageURL(e.target.value);
    setImageError(false);
  };

  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;

    setCheckableCategories(
      checkableCategories.map((category) =>
        category.id === categoryId
          ? { ...category, isSelect: !category.isSelect }
          : category,
      ),
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const requestBody = {
        title: newTitle,
        content: newContent,
        coverImageURL: newCoverImageURL,
        categoryIds: checkableCategories
          ? checkableCategories.filter((c) => c.isSelect).map((c) => c.id)
          : [],
      };
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }

      const postResponse = await res.json();
      setIsSubmitting(false);
      router.push(`/posts/${postResponse.id}`);
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事のPOSTリクエストに失敗しました\n${error.message}`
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

  if (!checkableCategories) {
    return (
      <div className="rounded-xl bg-rose-100 p-4 font-bold text-rose-700">
        {fetchErrorMsg}
      </div>
    );
  }

  const safePreviewHTML = DOMPurify.sanitize(newContent, {
    ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-amber-950">
          投稿記事の新規作成
        </h1>
        <Link
          href="/admin/posts"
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

      <div className="rounded-2xl bg-[#5a3b33] p-2.5 shadow-md">
        <form
          onSubmit={handleSubmit}
          className={cn(
            "space-y-5 rounded-xl border-2 border-dashed border-[#efe2a8]/80 p-5 text-[#fffdf9]",
            isSubmitting && "opacity-50",
          )}
        >
          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="block text-sm font-bold text-[#efe2a8]"
            >
              タイトル
            </label>
            <input
              type="text"
              id="title"
              name="title"
              className="w-full rounded-xl border border-[#efe2a8]/40 bg-[#412923] px-3.5 py-2 text-sm text-white placeholder:text-[#cbb5a7] focus:border-[#efe2a8] focus:outline-none"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="タイトルを記入してください"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="content"
                className="block text-sm font-bold text-[#efe2a8]"
              >
                本文
              </label>
              <span className="text-xs text-[#efe2a8]/70">
                Shift + Enter で &lt;br/&gt; を挿入
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#efe2a8]/30 bg-[#412923] p-1.5">
              <button
                type="button"
                onClick={() => insertTag("<b>", "</b>")}
                className="rounded-lg border border-[#efe2a8]/30 bg-[#5a3b33] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#704b41]"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => insertTag("<i>", "</i>")}
                className="rounded-lg border border-[#efe2a8]/30 bg-[#5a3b33] px-2.5 py-1 text-xs text-white italic hover:bg-[#704b41]"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => insertTag("<u>", "</u>")}
                className="rounded-lg border border-[#efe2a8]/30 bg-[#5a3b33] px-2.5 py-1 text-xs text-white underline hover:bg-[#704b41]"
              >
                U
              </button>
              <button
                type="button"
                onClick={() => insertTag("<p>", "</p>")}
                className="rounded-lg border border-[#efe2a8]/30 bg-[#5a3b33] px-2.5 py-1 text-xs text-white hover:bg-[#704b41]"
              >
                段落
              </button>
              <button
                type="button"
                onClick={() => insertTag("<br/>\n")}
                className="rounded-lg border border-[#efe2a8]/30 bg-[#5a3b33] px-2.5 py-1 text-xs text-white hover:bg-[#704b41]"
              >
                改行 &lt;br/&gt;
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id="content"
              name="content"
              className="h-40 w-full rounded-xl border border-[#efe2a8]/40 bg-[#412923] px-3.5 py-2 font-mono text-sm text-white placeholder:text-[#cbb5a7] focus:border-[#efe2a8] focus:outline-none"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="本文を記入してください"
              required
            />

            <div className="space-y-1">
              <div className="text-xs font-bold text-[#efe2a8]/90">
                本文プレビュー
              </div>
              <div
                className={cn(
                  "min-h-16 rounded-xl border border-[#efe2a8]/40 bg-[#fffdf9] p-3.5 text-sm leading-relaxed text-[#43302b]",
                  "[&_b]:font-bold [&_i]:italic [&_p]:mb-2 [&_strong]:font-bold [&_u]:underline",
                )}
                dangerouslySetInnerHTML={{
                  __html:
                    safePreviewHTML ||
                    '<span class="text-amber-800/40">ここにプレビューが表示されます</span>',
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="coverImageURL"
                className="block text-sm font-bold text-[#efe2a8]"
              >
                カバーイメージ (URL)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_IMAGES.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    onClick={() => {
                      setNewCoverImageURL(sample.url);
                      setImageError(false);
                    }}
                    className="rounded-full border border-[#efe2a8]/50 bg-[#412923] px-2.5 py-0.5 text-xs font-bold text-[#efe2a8] hover:bg-[#704b41]"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="url"
              id="coverImageURL"
              name="coverImageURL"
              className="w-full rounded-xl border border-[#efe2a8]/40 bg-[#412923] px-3.5 py-2 font-mono text-xs text-white placeholder:text-[#cbb5a7] focus:border-[#efe2a8] focus:outline-none"
              value={newCoverImageURL}
              onChange={handleCoverImageURLChange}
              placeholder="カバーイメージのURLを記入してください"
              required
            />
            {newCoverImageURL && (
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#efe2a8]/90">
                  画像プレビュー
                </div>
                {imageError ? (
                  <div className="flex items-center space-x-1 rounded-xl border border-rose-300 bg-rose-950/70 px-3 py-2 text-xs font-bold text-rose-200">
                    <FontAwesomeIcon icon={faTriangleExclamation} />
                    <span>
                      画像を読み込めませんでした。URLを確認してください。
                    </span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={newCoverImageURL}
                    alt="カバー画像プレビュー"
                    onError={() => setImageError(true)}
                    className="max-h-56 rounded-xl border border-[#efe2a8]/40 object-cover shadow-sm"
                  />
                )}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="text-sm font-bold text-[#efe2a8]">タグ</div>
            <div className="flex flex-wrap gap-2">
              {checkableCategories.length > 0 ? (
                checkableCategories.map((c) => (
                  <label
                    key={c.id}
                    className={cn(
                      "flex cursor-pointer items-center space-x-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                      c.isSelect
                        ? "border-emerald-400 bg-emerald-700 text-white"
                        : "border-[#efe2a8]/40 bg-[#412923] text-[#efe2a8] hover:bg-[#704b41]",
                    )}
                  >
                    <input
                      id={c.id}
                      type="checkbox"
                      checked={c.isSelect}
                      className="cursor-pointer accent-emerald-400"
                      onChange={() => switchCategoryState(c.id)}
                    />
                    <span>{c.name}</span>
                  </label>
                ))
              ) : (
                <div className="text-sm text-[#efe2a8]/70">
                  選択可能なカテゴリが存在しません。
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end border-t border-[#efe2a8]/30 pt-4">
            <button
              type="submit"
              className={cn(
                "rounded-full px-6 py-2 text-sm font-bold shadow-sm",
                "bg-emerald-600 text-white hover:bg-emerald-700",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
              disabled={isSubmitting}
            >
              記事を投稿
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Page;

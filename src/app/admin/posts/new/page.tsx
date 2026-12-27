"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTriangleExclamation,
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

// 投稿記事の新規作成のページ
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

  // テキストエリアの選択範囲をタグで囲む（未選択ならカーソル位置に挿入）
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

  // Shift+Enter で <br/> を自動挿入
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
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!checkableCategories) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  const safePreviewHTML = DOMPurify.sanitize(newContent, {
    ALLOWED_TAGS: ["p", "b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main>
      <div className="mb-4 flex items-center justify-between">
        <div className="text-2xl font-bold">投稿記事の新規作成</div>
        <Link
          href="/admin/posts"
          className="text-sm font-bold text-indigo-500 hover:underline"
        >
          一覧に戻る
        </Link>
      </div>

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

      <form
        onSubmit={handleSubmit}
        className={cn("space-y-4", isSubmitting && "opacity-50")}
      >
        <div className="space-y-1">
          <label htmlFor="title" className="block font-bold">
            タイトル
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="w-full rounded-md border-2 px-2 py-1"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="タイトルを記入してください"
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="content" className="block font-bold">
              本文
            </label>
            <span className="text-xs text-slate-500">
              Shift + Enter で &lt;br/&gt; を挿入
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-slate-300 bg-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => insertTag("<b>", "</b>")}
              title="太字 (<b>)"
              className="rounded border border-slate-300 bg-white px-2.5 py-0.5 text-sm font-bold hover:bg-slate-200"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => insertTag("<i>", "</i>")}
              title="斜体 (<i>)"
              className="rounded border border-slate-300 bg-white px-2.5 py-0.5 text-sm italic hover:bg-slate-200"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => insertTag("<u>", "</u>")}
              title="下線 (<u>)"
              className="rounded border border-slate-300 bg-white px-2.5 py-0.5 text-sm underline hover:bg-slate-200"
            >
              U
            </button>
            <button
              type="button"
              onClick={() => insertTag("<p>", "</p>")}
              title="段落 (<p>)"
              className="rounded border border-slate-300 bg-white px-2.5 py-0.5 text-sm hover:bg-slate-200"
            >
              段落
            </button>
            <button
              type="button"
              onClick={() => insertTag("<br/>\n")}
              title="改行 (<br/>)"
              className="rounded border border-slate-300 bg-white px-2.5 py-0.5 text-sm hover:bg-slate-200"
            >
              改行 &lt;br/&gt;
            </button>
          </div>

          <textarea
            ref={textareaRef}
            id="content"
            name="content"
            className="h-44 w-full rounded-md border-2 px-2 py-1 font-mono text-sm"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder="本文を記入してください"
            required
          />

          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-500">
              本文プレビュー
            </div>
            <div
              className={cn(
                "min-h-20 rounded-md border border-slate-300 bg-slate-50 p-3 text-sm",
                "[&_b]:font-bold [&_i]:italic [&_p]:mb-2 [&_strong]:font-bold [&_u]:underline",
              )}
              dangerouslySetInnerHTML={{
                __html:
                  safePreviewHTML ||
                  '<span class="text-slate-400">ここにプレビューが表示されます</span>',
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="coverImageURL" className="block font-bold">
            カバーイメージ (URL)
          </label>
          <input
            type="url"
            id="coverImageURL"
            name="coverImageURL"
            className="w-full rounded-md border-2 px-2 py-1"
            value={newCoverImageURL}
            onChange={handleCoverImageURLChange}
            placeholder="カバーイメージのURLを記入してください"
            required
          />
          {newCoverImageURL && (
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-500">
                画像プレビュー
              </div>
              {imageError ? (
                <div className="flex items-center space-x-1 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm font-bold text-red-500">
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
                  className="max-h-56 rounded-lg border border-slate-300 object-cover"
                />
              )}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="font-bold">タグ</div>
          <div className="flex flex-wrap gap-x-3.5">
            {checkableCategories.length > 0 ? (
              checkableCategories.map((c) => (
                <label key={c.id} className="flex space-x-1">
                  <input
                    id={c.id}
                    type="checkbox"
                    checked={c.isSelect}
                    className="mt-0.5 cursor-pointer"
                    onChange={() => switchCategoryState(c.id)}
                  />
                  <span className="cursor-pointer">{c.name}</span>
                </label>
              ))
            ) : (
              <div>選択可能なカテゴリが存在しません。</div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className={cn(
              "rounded-md px-5 py-1 font-bold",
              "bg-indigo-500 text-white hover:bg-indigo-600",
              "disabled:cursor-not-allowed",
            )}
            disabled={isSubmitting}
          >
            記事を投稿
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;

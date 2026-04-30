"use client";

import { useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import {
  History,
  Search,
  Trash2,
  Copy,
  Check,
  X,
  ChevronLeft,
  Filter,
} from "lucide-react";
import clsx from "clsx";
import { Article, PLATFORMS } from "@/lib/types";
import { getArticles, deleteArticle } from "@/lib/storage";

export default function HistoryPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [filterPlatform, setFilterPlatform] = useState<string>("all");
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [copied, setCopied] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const loadArticles = useCallback(() => {
    setArticles(getArticles());
  }, []);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const filtered = articles.filter((a) => {
    const matchSearch =
      !search ||
      a.topic.toLowerCase().includes(search.toLowerCase()) ||
      a.content.toLowerCase().includes(search.toLowerCase());
    const matchPlatform =
      filterPlatform === "all" || a.platform === filterPlatform;
    return matchSearch && matchPlatform;
  });

  function handleDelete(id: string) {
    deleteArticle(id);
    loadArticles();
    setDeleteConfirm(null);
    if (selectedArticle?.id === id) setSelectedArticle(null);
  }

  function handleCopy(content: string) {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("复制失败，请手动选择文本复制");
    }
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Article detail view
  if (selectedArticle) {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedArticle(null)}
            className="flex items-center gap-1 text-muted hover:text-foreground mb-6 transition pt-12 md:pt-0"
          >
            <ChevronLeft size={18} />
            返回列表
          </button>

          <div className="bg-card-bg rounded-2xl border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">
                    {selectedArticle.topic}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={clsx(
                        "text-xs px-2 py-0.5 rounded-full font-medium text-white",
                        selectedArticle.platform === "wechat"
                          ? "bg-wechat"
                          : "bg-xiaohongshu"
                      )}
                    >
                      {selectedArticle.platform === "wechat"
                        ? "微信公众号"
                        : "小红书"}
                    </span>
                    <span className="text-xs text-muted">
                      {selectedArticle.style}
                    </span>
                    <span className="text-xs text-muted">
                      {formatDate(selectedArticle.createdAt)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(selectedArticle.content)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary-hover transition"
                >
                  {copied ? (
                    <>
                      <Check size={14} />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      复制全文
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="markdown-body">
                <ReactMarkdown>{selectedArticle.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 pt-12 md:pt-0">
          <h1 className="text-2xl md:text-3xl font-bold">
            <History className="inline text-primary mr-2" size={28} />
            历史文章
          </h1>
          <p className="text-muted mt-2">
            管理你生成过的所有文章（共 {articles.length} 篇）
          </p>
        </div>

        {/* Filters */}
        <div className="bg-card-bg rounded-2xl border border-border p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search */}
            <div className="flex-1 relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索选题或内容..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition text-sm"
              />
            </div>
            {/* Platform filter */}
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-muted" />
              <div className="flex gap-1">
                <button
                  onClick={() => setFilterPlatform("all")}
                  className={clsx(
                    "px-3 py-2 rounded-lg text-xs font-medium transition",
                    filterPlatform === "all"
                      ? "bg-primary text-white"
                      : "bg-accent text-muted hover:text-foreground"
                  )}
                >
                  全部
                </button>
                {PLATFORMS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setFilterPlatform(p.value)}
                    className={clsx(
                      "px-3 py-2 rounded-lg text-xs font-medium transition",
                      filterPlatform === p.value
                        ? p.value === "wechat"
                          ? "bg-wechat text-white"
                          : "bg-xiaohongshu text-white"
                        : "bg-accent text-muted hover:text-foreground"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Article list */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <History size={48} className="mx-auto text-muted/30 mb-4" />
            <p className="text-muted">
              {articles.length === 0
                ? "还没有生成过文章，去创作一篇吧！"
                : "没有找到匹配的文章"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((article) => (
              <div
                key={article.id}
                className="bg-card-bg rounded-xl border border-border p-4 hover:shadow-md transition-shadow cursor-pointer group"
                onClick={() => setSelectedArticle(article)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate group-hover:text-primary transition">
                      {article.topic}
                    </h3>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span
                        className={clsx(
                          "text-xs px-2 py-0.5 rounded-full font-medium text-white",
                          article.platform === "wechat"
                            ? "bg-wechat"
                            : "bg-xiaohongshu"
                        )}
                      >
                        {article.platform === "wechat"
                          ? "微信公众号"
                          : "小红书"}
                      </span>
                      <span className="text-xs text-muted">
                        {article.style}
                      </span>
                      <span className="text-xs text-muted">
                        {formatDate(article.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-muted mt-2 line-clamp-2">
                      {article.content.replace(/[#*_~`>\-]/g, "").slice(0, 150)}
                      ...
                    </p>
                  </div>

                  {/* Delete button */}
                  <div
                    className="flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {deleteConfirm === article.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="p-2 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition text-xs font-medium"
                        >
                          确认
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="p-2 rounded-lg bg-accent hover:bg-border transition"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(article.id)}
                        className="p-2 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

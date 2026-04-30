"use client";

import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";
import clsx from "clsx";
import { PLATFORMS, STYLES } from "@/lib/types";
import { saveArticle, generateId } from "@/lib/storage";

export default function HomePage() {
  const searchParams = useSearchParams();
  const [topic, setTopic] = useState("");
  const [platform, setPlatform] = useState<"wechat" | "xiaohongshu">("wechat");
  const [style, setStyle] = useState("干货分享");
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);

  // 从 URL 参数读取选题（热点页跳转过来）
  useEffect(() => {
    const topicParam = searchParams.get("topic");
    if (topicParam) setTopic(topicParam);
  }, [searchParams]);

  async function handleGenerate() {
    if (!topic.trim()) return;
    setIsGenerating(true);
    setContent("");
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), platform, style }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "生成失败");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("无法读取响应流");

      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        setContent(fullContent);

        // Auto scroll
        if (contentRef.current) {
          contentRef.current.scrollTop = contentRef.current.scrollHeight;
        }
      }

      // Save to localStorage
      if (fullContent.trim()) {
        saveArticle({
          id: generateId(),
          topic: topic.trim(),
          platform,
          style,
          content: fullContent,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请重试");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCopy() {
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

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 pt-12 md:pt-0">
          <h1 className="text-2xl md:text-3xl font-bold">
            <Sparkles className="inline text-primary mr-2" size={28} />
            创作爆款文章
          </h1>
          <p className="text-muted mt-2">输入选题，AI 帮你生成高质量爆款内容</p>
        </div>

        {/* Form */}
        <div className="bg-card-bg rounded-2xl border border-border p-6 mb-6 space-y-6">
          {/* Topic input */}
          <div>
            <label className="block text-sm font-medium mb-2">选题内容</label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="例如：30岁转行做程序员是什么体验、5个让你效率翻倍的工作习惯..."
              className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
              rows={3}
            />
          </div>

          {/* Platform selection */}
          <div>
            <label className="block text-sm font-medium mb-2">发布平台</label>
            <div className="flex gap-3">
              {PLATFORMS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPlatform(p.value)}
                  className={clsx(
                    "flex-1 py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all",
                    platform === p.value
                      ? p.value === "wechat"
                        ? "border-wechat bg-wechat/5 text-wechat"
                        : "border-xiaohongshu bg-xiaohongshu/5 text-xiaohongshu"
                      : "border-border hover:border-muted/50"
                  )}
                >
                  {p.value === "wechat" ? "📱 " : "📕 "}
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Style selection */}
          <div>
            <label className="block text-sm font-medium mb-2">写作风格</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setStyle(s.value)}
                  className={clsx(
                    "py-2.5 px-4 rounded-xl border-2 text-sm font-medium transition-all",
                    style === s.value
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:border-muted/50"
                  )}
                >
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className={clsx(
              "w-full py-3.5 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2",
              isGenerating || !topic.trim()
                ? "bg-muted cursor-not-allowed"
                : "bg-primary hover:bg-primary-hover shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98]"
            )}
          >
            {isGenerating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                正在生成中...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                开始生成
              </>
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm">
            {error}
          </div>
        )}

        {/* Generated content */}
        {(content || isGenerating) && (
          <div className="bg-card-bg rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <span
                  className={clsx(
                    "inline-block w-2 h-2 rounded-full",
                    isGenerating ? "bg-success animate-pulse" : "bg-primary"
                  )}
                />
                <span className="text-sm font-medium">
                  {isGenerating ? "正在生成..." : "生成完成"}
                </span>
                <span className="text-xs text-muted">
                  {platform === "wechat" ? "📱 微信公众号" : "📕 小红书"} · {style}
                </span>
              </div>
              {content && !isGenerating && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-accent hover:bg-border transition"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-success" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      复制全文
                    </>
                  )}
                </button>
              )}
            </div>
            <div
              ref={contentRef}
              className="p-6 max-h-[600px] overflow-y-auto"
            >
              <div
                className={clsx(
                  "markdown-body",
                  isGenerating && "streaming-cursor"
                )}
              >
                <ReactMarkdown>{content}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

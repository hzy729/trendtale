"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Flame,
  RefreshCw,
  ExternalLink,
  Sparkles,
  Loader2,
} from "lucide-react";
import clsx from "clsx";

interface TrendingItem {
  title: string;
  url: string;
  hot?: string;
  rank: number;
}

const TABS = [
  { key: "weibo", label: "微博热搜", emoji: "🔥", color: "text-orange-500", bg: "bg-orange-500" },
  { key: "wechat", label: "头条热榜", emoji: "📱", color: "text-wechat", bg: "bg-wechat" },
  { key: "xiaohongshu", label: "百度热搜", emoji: "🔍", color: "text-xiaohongshu", bg: "bg-xiaohongshu" },
];

export default function TrendingPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("weibo");
  const [data, setData] = useState<Record<string, TrendingItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState("");

  const fetchTrending = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetch("/api/trending");
      if (!res.ok) throw new Error("获取失败");
      const result = await res.json();
      setData({
        weibo: result.weibo || [],
        wechat: result.wechat || [],
        xiaohongshu: result.xiaohongshu || [],
      });
      setUpdatedAt(result.updatedAt || new Date().toISOString());
    } catch (err) {
      console.error("Fetch trending failed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTrending();
  }, [fetchTrending]);

  function handleUseAsTopic(title: string) {
    // 将热点话题作为选题跳转到生成页
    const params = new URLSearchParams({ topic: title });
    router.push(`/?${params.toString()}`);
  }

  const currentTab = TABS.find((t) => t.key === activeTab)!;
  const currentList = data[activeTab] || [];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 pt-12 md:pt-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                <Flame className="inline text-orange-500 mr-2" size={28} />
                热点追踪
              </h1>
              <p className="text-muted mt-2">
                实时热点话题，点击即可一键生成爆款文章
              </p>
            </div>
            <button
              onClick={() => fetchTrending(true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-card-bg border border-border hover:bg-accent transition disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              刷新
            </button>
          </div>
          {updatedAt && (
            <p className="text-xs text-muted mt-2">
              更新时间：{new Date(updatedAt).toLocaleString("zh-CN")}
            </p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                "flex-1 py-3 px-4 rounded-xl font-medium text-sm transition-all border-2",
                activeTab === tab.key
                  ? `${tab.bg} text-white border-transparent shadow-md`
                  : "border-border bg-card-bg hover:bg-accent"
              )}
            >
              {tab.emoji} {tab.label}
              {data[tab.key]?.length > 0 && (
                <span
                  className={clsx(
                    "ml-1.5 text-xs px-1.5 py-0.5 rounded-full",
                    activeTab === tab.key
                      ? "bg-white/20"
                      : "bg-accent text-muted"
                  )}
                >
                  {data[tab.key].length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-primary mb-4" />
            <p className="text-muted">正在获取最新热点数据...</p>
          </div>
        ) : currentList.length === 0 ? (
          <div className="text-center py-20">
            <Flame size={48} className="mx-auto text-muted/30 mb-4" />
            <p className="text-muted">暂无{currentTab.label}数据</p>
            <p className="text-xs text-muted mt-1">
              数据源可能暂时不可用，请稍后刷新重试
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {currentList.map((item, index) => (
              <div
                key={`${item.rank}-${item.title}`}
                className="bg-card-bg rounded-xl border border-border p-4 hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <span
                    className={clsx(
                      "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold",
                      index < 3
                        ? `${currentTab.bg} text-white`
                        : "bg-accent text-muted"
                    )}
                  >
                    {item.rank}
                  </span>

                  {/* Title */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate group-hover:text-primary transition">
                      {item.title}
                    </h3>
                    {item.hot && (
                      <span className="text-xs text-muted">{item.hot}</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={() => handleUseAsTopic(item.title)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-white hover:bg-primary-hover transition"
                      title="用这个选题生成文章"
                    >
                      <Sparkles size={12} />
                      生成文章
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-accent transition"
                      title="查看原文"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={14} />
                    </a>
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

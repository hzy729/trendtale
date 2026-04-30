import { NextRequest } from "next/server";

export interface TrendingItem {
  title: string;
  url: string;
  hot?: string;
  rank: number;
}

export interface TrendingResult {
  weibo: TrendingItem[];
  wechat: TrendingItem[];
  xiaohongshu: TrendingItem[];
  updatedAt: string;
}

// 使用 pearktrue 聚合热榜 API
const API_BASE = "https://api.pearktrue.cn/api/dailyhot/";

interface PearkItem {
  id?: string;
  title?: string;
  desc?: string;
  url?: string;
  mobileUrl?: string;
  hot?: number | string;
}

async function fetchHotList(
  platformTitle: string
): Promise<TrendingItem[]> {
  try {
    const res = await fetch(
      `${API_BASE}?title=${encodeURIComponent(platformTitle)}`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
        next: { revalidate: 300 },
      }
    );
    const data = await res.json();
    if (data.code !== 200 || !Array.isArray(data.data)) return [];

    return data.data.slice(0, 30).map((item: PearkItem, i: number) => ({
      title: item.title || item.desc || "",
      url: item.url || item.mobileUrl || "#",
      hot: item.hot ? String(item.hot) : "",
      rank: i + 1,
    }));
  } catch (e) {
    console.error(`Fetch ${platformTitle} failed:`, e);
    return [];
  }
}

export async function GET(req: NextRequest) {
  const platform = req.nextUrl.searchParams.get("platform") || "all";

  try {
    const result: Partial<TrendingResult> = {
      updatedAt: new Date().toISOString(),
    };

    // 并行请求三个平台数据
    const tasks: Promise<void>[] = [];

    if (platform === "all" || platform === "weibo") {
      tasks.push(
        fetchHotList("微博").then((data) => {
          result.weibo = data;
        })
      );
    }

    if (platform === "all" || platform === "wechat") {
      // 微信读书热榜作为微信生态热点参考
      tasks.push(
        fetchHotList("今日头条").then((data) => {
          result.wechat = data;
        })
      );
    }

    if (platform === "all" || platform === "xiaohongshu") {
      // 小红书无直接热榜，使用百度热搜作为内容创作参考
      tasks.push(
        fetchHotList("百度").then((data) => {
          result.xiaohongshu = data;
        })
      );
    }

    await Promise.all(tasks);

    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: `获取热点失败: ${error}` },
      { status: 500 }
    );
  }
}

export interface Article {
  id: string;
  topic: string;
  platform: "wechat" | "xiaohongshu";
  style: string;
  content: string;
  createdAt: string;
}

export const PLATFORMS = [
  { value: "wechat" as const, label: "微信公众号", color: "bg-wechat" },
  { value: "xiaohongshu" as const, label: "小红书", color: "bg-xiaohongshu" },
];

export const STYLES = [
  { value: "干货分享", label: "干货分享", emoji: "📚" },
  { value: "情感共鸣", label: "情感共鸣", emoji: "💖" },
  { value: "故事叙述", label: "故事叙述", emoji: "📖" },
  { value: "观点输出", label: "观点输出", emoji: "💡" },
  { value: "种草推荐", label: "种草推荐", emoji: "🌱" },
  { value: "热点评论", label: "热点评论", emoji: "🔥" },
];

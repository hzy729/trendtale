import { NextRequest } from "next/server";

function getSystemPrompt(platform: string, style: string): string {
  const platformGuide =
    platform === "wechat"
      ? `你是一位资深的微信公众号爆款文章写手。请按照以下要求创作：
- 标题要有吸引力，可使用数字、疑问、反转等技巧
- 开头要有强力钩子，前3句话决定读者是否继续阅读
- 段落短小精悍，每段不超过3-4行
- 善用小标题分段，增强可读性
- 结尾要有引导互动的话术（点赞、在看、转发）
- 整体字数控制在1500-2500字
- 使用适当的emoji装饰，但不要过多`
      : `你是一位资深的小红书爆款笔记写手。请按照以下要求创作：
- 标题要包含关键词和emoji，控制在20字以内
- 开头第一句就要抓住眼球
- 多用emoji表情符号装饰文字🌟✨💫
- 段落要短，善用换行增加呼吸感
- 口语化表达，像跟朋友聊天一样
- 结尾加上相关话题标签 #话题#
- 整体字数控制在500-1000字
- 多用感叹号和语气词增加感染力`;

  const styleGuide: Record<string, string> = {
    干货分享:
      "以分享实用知识为主，结构清晰，要有明确的知识点和可操作的建议。可使用列表、步骤等方式呈现。",
    情感共鸣:
      "以情感触动为核心，用真实故事或场景引发读者共鸣。语言温暖细腻，能让读者产生'说的就是我'的感觉。",
    故事叙述:
      "以讲故事的方式展开，有起承转合，情节引人入胜。通过故事传达观点或道理，让读者沉浸其中。",
    观点输出:
      "以鲜明的个人观点为核心，论证有力，逻辑清晰。敢于表达不同看法，但保持理性客观。",
    种草推荐:
      "以真实体验为基础，详细描述使用感受和效果。突出产品/事物的亮点，给出中肯的推荐理由。",
    热点评论:
      "围绕当下热点话题展开评论，角度独特，分析深入。能引发读者思考和讨论。",
  };

  return `${platformGuide}

写作风格要求：${styleGuide[style] || "自由发挥，写出有吸引力的内容。"}

重要：直接输出文章内容，不要输出任何解释性文字。使用Markdown格式排版。`;
}

export async function POST(req: NextRequest) {
  try {
    const { topic, platform, style } = await req.json();

    if (!topic || !platform || !style) {
      return Response.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "未配置 DEEPSEEK_API_KEY，请在 .env.local 中设置" },
        { status: 500 }
      );
    }

    const systemPrompt = getSystemPrompt(platform, style);
    const userPrompt = `请围绕以下选题创作一篇爆款文章：\n\n选题：${topic}`;

    const response = await fetch(
      "https://api.deepseek.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          stream: true,
          temperature: 0.8,
          max_tokens: 4096,
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      return Response.json(
        { error: `DeepSeek API 错误: ${response.status} ${err}` },
        { status: 500 }
      );
    }

    // Stream the response
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith("data: ")) continue;
              const data = trimmed.slice(6);
              if (data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(encoder.encode(content));
                }
              } catch {
                // skip invalid JSON
              }
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return Response.json(
      { error: `服务器错误: ${error}` },
      { status: 500 }
    );
  }
}

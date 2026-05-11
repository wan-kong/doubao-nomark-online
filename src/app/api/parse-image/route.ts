import { parseDoubaoImage, parseQianwenImage } from "@/lib/parsers";
import { withRetry } from "@/lib/retry";

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return Response.json(
        { success: false, error: "请提供有效的链接" },
        { status: 400 },
      );
    }

    const isQianwen = url.includes("qianwen.com");
    const images = await withRetry(
      () => (isQianwen ? parseQianwenImage(url) : parseDoubaoImage(url)),
      "解析图片",
    );

    if (images.length === 0) {
      return Response.json(
        { success: false, error: "未找到任何图片" },
        { status: 404 },
      );
    }

    return Response.json({ success: true, data: images });
  } catch (e) {
    const message = e instanceof Error ? e.message : "解析失败，请稍后重试";
    return Response.json({ success: false, error: message }, { status: 500 });
  }
}

import { parseDoubaoVideo } from "@/lib/parsers";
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

    const video = await withRetry(() => parseDoubaoVideo(url), "解析视频");

    return Response.json({ success: true, data: video });
  } catch (e) {
    const message = e instanceof Error ? e.message : "解析失败，请稍后重试";
    return Response.json({ success: false, error: message }, { status: 500 });
  }
}

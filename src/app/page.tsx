import type { Metadata } from "next";
import { HomePage } from "../components/home";

export const metadata: Metadata = {
  title: "去水印 - 豆包 / 千问",
  description: "从豆包、千问等平台分享链接中提取无水印的原始图片和视频资源",
};

export default function Page() {
  return <HomePage />;
}

"use client";

import { RiArrowRightUpLine, RiLink } from "@remixicon/react";
import { useState } from "react";
import type { ImageResult, VideoResult } from "@/lib/parsers";
import { detectPlatform, getApiEndpoint, PLATFORMS } from "@/lib/platforms";

export function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<ImageResult[] | null>(null);
  const [video, setVideo] = useState<VideoResult | null>(null);

  const platform = detectPlatform(url);

  async function handleParse() {
    setError(null);
    setImages(null);
    setVideo(null);

    if (!platform) {
      setError("无法识别链接类型，请使用豆包/千问对话或豆包视频分享链接");
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch(getApiEndpoint(platform), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const result = await resp.json();

      if (!result.success) {
        setError(result.error);
      } else if (platform.contentType === "image") {
        setImages(result.data);
      } else {
        setVideo(result.data);
      }
    } catch {
      setError("请求失败，请检查网络连接");
    } finally {
      setLoading(false);
    }
  }

  const placeholder = "粘贴豆包 / 千问分享链接..."

  return (
    <div className="flex flex-col flex-1 bg-background">
      {/* Noise Texture */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <filter id="noise-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.4"
            numOctaves="6"
          />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.15 0"
          />
        </filter>
      </svg>
      <div className="noise-overlay fixed inset-0 pointer-events-none z-50" />

      <main className="relative flex flex-col w-full max-w-2xl mx-auto gap-0 px-4 sm:px-6 pt-12 sm:pt-20 pb-20">
        {/* ── Header ──────────────────────────────────── */}
        <header className="flex flex-col gap-6 pb-10 border-b border-border">
          <div className="flex flex-col gap-3">
            <h1 className="font-(family-name:--font-ui) font-semibold text-4xl sm:text-5xl tracking-tight text-foreground">
              去水印
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
              粘贴豆包 / 千问分享链接，提取无水印原始图片与视频
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.15em] text-muted-foreground/60 mr-2">
              支持平台
            </span>
            {PLATFORMS.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 border border-border bg-muted/30 px-2.5 py-1 font-(family-name:--font-data) text-[10px] uppercase tracking-[0.1em] text-muted-foreground"
              >
                {p.name}
                <span className="text-muted-foreground/40">·</span>
                {p.contentLabel}
              </span>
            ))}
          </div>
        </header>

        {/* ── Form ────────────────────────────────────── */}
        <div className="flex flex-col gap-4 py-8 border-b border-border">
          {platform && (
            <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.15em] text-accent">
              已识别 / {platform.name} · {platform.contentLabel}
            </span>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <RiLink
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none"
              />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleParse();
                }}
                placeholder={placeholder}
                className="w-full h-11 pl-9 pr-3 bg-muted/30 border border-border text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-foreground/25 focus:bg-transparent transition-colors"
              />
            </div>
            <button
              type="button"
              onClick={handleParse}
              disabled={loading || !url}
              className="inline-flex items-center justify-center gap-2 h-11 px-8 border border-foreground/20 bg-foreground text-background text-sm font-medium hover:bg-foreground/90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0"
            >
              {loading ? "解析中..." : "解析"}
            </button>
          </div>

          {error && (
            <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.12em] text-destructive">
              [错误] {error}
            </span>
          )}
        </div>

        {/* ── Image Results ───────────────────────────── */}
        {images && images.length > 0 && (
          <section className="flex flex-col gap-6 py-8 border-b border-border">
            <div className="flex items-baseline gap-3">
              <h2 className="font-(family-name:--font-ui) font-medium text-lg text-foreground">
                解析结果
              </h2>
              <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                {platform?.name} · {images.length} 张图片
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {images.map((img, i) => (
                <div
                  key={img.url}
                  className="group flex flex-col border border-border bg-card overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden border-b border-border">
                    <img
                      src={img.url}
                      alt={`图片 ${i + 1}`}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3 py-2.5">
                    <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      {img.width} × {img.height}
                    </span>
                    <a
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-(family-name:--font-data) text-[10px] uppercase tracking-[0.1em] text-accent hover:text-accent-foreground transition-colors no-underline"
                    >
                      下载原图
                      <RiArrowRightUpLine size={12} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Video Result ────────────────────────────── */}
        {video && (
          <section className="flex flex-col gap-6 py-8">
            <div className="flex items-baseline gap-3">
              <h2 className="font-(family-name:--font-ui) font-medium text-lg text-foreground">
                解析结果
              </h2>
              <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                {platform?.name} · 视频
              </span>
            </div>
            <div className="flex flex-col border border-border bg-card overflow-hidden">
              <video
                src={video.url}
                controls
                poster={video.poster_url}
                className="w-full border-b border-border bg-background"
                preload="metadata"
              >
                <track kind="captions" />
              </video>

              <div className="flex flex-col">
                <StatRow
                  label="分辨率"
                  value={`${video.width} × ${video.height}`}
                />
                <StatRow label="清晰度" value={video.definition} last />
              </div>

              <div className="flex gap-4 px-3 py-2.5 border-t border-border">
                <DownloadLink href={video.url} label="下载视频" />
                {video.poster_url && (
                  <DownloadLink href={video.poster_url} label="下载封面" />
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── Footer ──────────────────────────────────── */}
        <footer className="flex items-center gap-6 pt-20">
          <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
            去水印
          </span>
          <a
            href="https://github.com/wan-kong/doubao-nomark-online"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-(family-name:--font-data) text-[10px] uppercase tracking-[0.1em] text-muted-foreground/60 hover:text-foreground transition-colors no-underline"
          >
            GitHub
            <RiArrowRightUpLine size={12} />
          </a>
        </footer>
      </main>
    </div>
  );
}

function StatRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between px-3 py-2.5 ${last ? "" : "border-b border-border"}`}
    >
      <span className="font-(family-name:--font-data) text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

function DownloadLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-(family-name:--font-data) text-[10px] uppercase tracking-[0.1em] text-accent hover:text-accent-foreground transition-colors no-underline"
    >
      {label}
      <RiArrowRightUpLine size={12} />
    </a>
  );
}

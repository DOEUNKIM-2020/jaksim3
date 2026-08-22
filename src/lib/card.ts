import type { QuizResult, TypeKey } from "./types";
import { TYPE_PROFILES } from "./quiz";

const SIZE = 1080;
const TYPE_ORDER: TypeKey[] = ["collector", "closer", "builder", "finisher"];

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  const lines: string[] = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return lines.length;
}

export function renderResultCard(canvas: HTMLCanvasElement, result: QuizResult): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const { profile, scores, totalAnswered } = result;

  // 배경 그라디언트
  const grad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  grad.addColorStop(0, "#1a1410");
  grad.addColorStop(1, "#241a10");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // 상단 브랜드
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "700 34px 'Pretendard', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("작심삼일 · 사이드프로젝트 생존유형", 70, 100);

  // 이모지
  ctx.font = "170px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(profile.emoji, SIZE / 2, 340);

  // 유형명
  ctx.fillStyle = "#fff6e8";
  ctx.font = "800 78px 'Pretendard', sans-serif";
  ctx.fillText(profile.name, SIZE / 2, 460);

  // 한줄 설명
  ctx.fillStyle = profile.color;
  ctx.font = "600 34px 'Pretendard', sans-serif";
  ctx.textAlign = "center";
  wrapText(ctx, `"${profile.oneLine}"`, SIZE / 2, 530, 860, 46);

  // 점수 분포 바
  const barTop = 660;
  const barLeft = 130;
  const barWidth = SIZE - barLeft * 2;
  const barHeight = 34;
  const gap = 58;
  ctx.textAlign = "left";
  TYPE_ORDER.forEach((key, i) => {
    const t = TYPE_PROFILES[key];
    const pct = totalAnswered ? scores[key] / totalAnswered : 0;
    const y = barTop + i * gap;
    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.fillRect(barLeft, y, barWidth, barHeight);
    ctx.fillStyle = t.color;
    ctx.fillRect(barLeft, y, Math.max(6, barWidth * pct), barHeight);
    ctx.fillStyle = "#f0e6d6";
    ctx.font = "600 24px 'Pretendard', sans-serif";
    ctx.fillText(`${t.emoji} ${t.name}`, barLeft, y - 10);
    ctx.textAlign = "right";
    ctx.fillText(`${Math.round(pct * 100)}%`, barLeft + barWidth, y - 10);
    ctx.textAlign = "left";
  });

  // 하단 CTA
  ctx.textAlign = "center";
  ctx.fillStyle = "#8a7a63";
  ctx.font = "500 26px 'Pretendard', sans-serif";
  ctx.fillText("나의 생존유형은? — 작심삼일 테스트", SIZE / 2, SIZE - 70);
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, "image/png");
}

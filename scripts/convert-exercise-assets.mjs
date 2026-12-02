// Converte os originais GIF/PNG para MP4 (H.264) e WebP.
// O player do app usa <video>; GIF é imagem e não pode ser reproduzido nele
// (foi aqui que surgiu o erro de "media type").
// Originais ficam em resources/exercise-sources (fora do bundle); apenas os
// ficheiros optimizados são publicados em public/animations/exercises.
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";

const sourceDir = path.resolve("resources/exercise-sources");
const publicDir = path.resolve("public/animations/exercises");
const manifestPath = path.join(sourceDir, "source-manifest.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));

await mkdir(publicDir, { recursive: true });
const run = (args) => execFileSync(ffmpegPath, ["-y", "-hide_banner", "-loglevel", "error", ...args]);
const runtime = [];

for (const asset of manifest) {
  const gif = path.join(sourceDir, `${asset.id}.gif`);
  const png = path.join(sourceDir, `${asset.id}.png`);
  const mp4 = path.join(publicDir, `${asset.id}.mp4`);
  const webp = path.join(publicDir, `${asset.id}.webp`);

  // 720x720, 15 fps, H.264 yuv420p, faststart — reproduz em qualquer WebView.
  run([
    "-i", gif,
    "-vf", "fps=15,scale=720:720:flags=lanczos",
    "-c:v", "libx264",
    "-preset", "slow",
    "-crf", "26",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    "-an", mp4,
  ]);

  run(["-i", png, "-c:v", "libwebp", "-quality", "82", webp]);

  runtime.push({
    id: asset.id,
    video: `/animations/exercises/${asset.id}.mp4`,
    poster: `/animations/exercises/${asset.id}.webp`,
    bytes: (await readFile(mp4)).length,
    sourceSha256: asset.sha256,
  });
  console.log(`${asset.id}: ${runtime[runtime.length - 1].bytes} bytes MP4`);
}

await writeFile(path.join(publicDir, "manifest.json"), JSON.stringify(runtime, null, 2) + "\n");
console.log(`Manifesto de runtime gravado em ${publicDir}/manifest.json`);

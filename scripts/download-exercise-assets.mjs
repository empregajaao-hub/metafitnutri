import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const origin = "https://www.gifdotreino.com";
// Originais ficam fora de public/ para não serem enviados no bundle do app.
const outputDir = path.resolve("resources/exercise-sources");

// Biblioteca fechada: cada id aqui tem de existir também em workoutLibrary.ts.
const assets = [
  // Casa / peso corporal
  { id: "agachamento", source: "Exercicios/Calistenia/Agachamento.gif", thumbnail: "thumbnails/Agachamento.png" },
  { id: "afundo", source: "Exercicios/Calistenia/Afundo.gif", thumbnail: "thumbnails/Afundo.png" },
  { id: "agachamento-salto", source: "Exercicios/Calistenia/Agachamento com Salto.gif", thumbnail: "thumbnails/Agachamento com Salto.png" },
  { id: "flexao", source: "Exercicios/Calistenia/Flexão.gif", thumbnail: "thumbnails/Flexão.png" },
  { id: "burpees", source: "Exercicios/Crossfit/Burpees.gif", thumbnail: "thumbnails/Burpees.png" },
  { id: "polichinelos", source: "Exercicios/Funcional e HIT/Polichinelos.gif", thumbnail: "thumbnails/Polichinelos.png" },
  { id: "elevacao-pelvica", source: "Exercicios/Calistenia/Elevação Pélvica Declinado.gif", thumbnail: "thumbnails/Elevação Pélvica Declinado.png" },
  { id: "superman", source: "Exercicios/Eretor Lombar/Superman.gif", thumbnail: "thumbnails/Superman.png" },
  { id: "abdominal", source: "Exercicios/Mobilidade/Contração abdominal.gif", thumbnail: "thumbnails/Contração abdominal.png" },
  { id: "ponte-gluteos", source: "Exercicios/Funcional e HIT/Ponte de Glúteos.gif", thumbnail: "thumbnails/Ponte de Glúteos.png" },
  // Ginásio
  { id: "supino-reto", source: "Exercicios/Peitoral/Supino Reto.gif", thumbnail: "thumbnails/Supino Reto.png" },
  { id: "agachamento-barra", source: "Exercicios/Pernas/Agachamento Barra.gif", thumbnail: "thumbnails/Agachamento Barra.png" },
  { id: "leg-press", source: "Exercicios/Pernas/Leg Press.gif", thumbnail: "thumbnails/Leg Press.png" },
  { id: "cadeira-extensora", source: "Exercicios/Pernas/Cadeira extensora.gif", thumbnail: "thumbnails/Cadeira extensora.png" },
  { id: "levantamento-terra", source: "Exercicios/Costas/Levantamento Terra.gif", thumbnail: "thumbnails/Levantamento Terra.png" },
  { id: "puxada-alta", source: "Exercicios/Costas/Puxada Alta.gif", thumbnail: "thumbnails/Puxada Alta.png" },
  { id: "remada-curvada", source: "Exercicios/Costas/Remada Curvada com Barra.gif", thumbnail: "thumbnails/Remada Curvada com Barra.png" },
  { id: "rosca-barra", source: "Exercicios/Bíceps/Rosca Direta com Barra.gif", thumbnail: "thumbnails/Rosca Direta com Barra.png" },
  { id: "desenvolvimento-ombros", source: "Exercicios/Ombros/Desenvolvimento de ombro na máquina.gif", thumbnail: "thumbnails/Desenvolvimento de ombro na máquina.png" },
  { id: "elevacao-lateral", source: "Exercicios/Ombros/Elevação lateral alternada com halteres.gif", thumbnail: "thumbnails/Elevação lateral alternada com halteres.png" },
  { id: "triceps-barra", source: "Exercicios/Tríceps/Extensão de tríceps com barra atrás da cabeça.gif", thumbnail: "thumbnails/Extensão de tríceps com barra atrás da cabeça.png" },
  { id: "esteira", source: "Exercicios/Cardio/Esteira Ergométrica.gif", thumbnail: "thumbnails/Esteira Ergométrica.png" },
];

const urlFor = (relativePath) => `${origin}/${relativePath.split("/").map(encodeURIComponent).join("/")}`;

async function download(relativePath, expectedType) {
  const url = urlFor(relativePath);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.startsWith(expectedType)) throw new Error(`Tipo inesperado em ${url}: ${contentType}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 100 || buffer.length > 30 * 1024 * 1024) {
    throw new Error(`Tamanho inválido (${buffer.length} bytes): ${url}`);
  }
  return { url, buffer };
}

await mkdir(outputDir, { recursive: true });
const manifest = [];

for (const asset of assets) {
  const [animation, poster] = await Promise.all([
    download(asset.source, "image/gif"),
    download(asset.thumbnail, "image/png"),
  ]);

  const gifName = `${asset.id}.gif`;
  const posterName = `${asset.id}.png`;
  await Promise.all([
    writeFile(path.join(outputDir, gifName), animation.buffer),
    writeFile(path.join(outputDir, posterName), poster.buffer),
  ]);

  manifest.push({
    id: asset.id,
    sourceUrl: animation.url,
    posterSourceUrl: poster.url,
    bytes: animation.buffer.length,
    sha256: createHash("sha256").update(animation.buffer).digest("hex"),
    authorization:
      "Uso solicitado pelo titular do projeto; confirmar direitos de redistribuição com Gif do Treino antes de publicar.",
  });
  console.log(`${asset.id}: ${(animation.buffer.length / 1024).toFixed(0)} KiB`);
}

await writeFile(path.join(outputDir, "source-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Manifesto gravado em ${outputDir}/source-manifest.json`);

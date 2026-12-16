import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const userId = process.env.INSTAGRAM_USER_ID;
const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
const apiVersion = process.env.INSTAGRAM_API_VERSION || "v22.0";
const repoRoot = process.cwd();
const feedPath = path.join(repoRoot, "data", "instagram.yaml");
const imageDirectory = path.join(repoRoot, "assets", "images", "instagram");
const imageLimit = 3;
const maxImageBytes = 15 * 1024 * 1024;
const permalinkPattern =
  /^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?(\?[^\s]*)?$/;

if (!userId || !accessToken) {
  throw new Error("INSTAGRAM_USER_ID and INSTAGRAM_ACCESS_TOKEN are required.");
}

if (!/^v\d+\.\d+$/.test(apiVersion)) {
  throw new Error("INSTAGRAM_API_VERSION must look like v22.0.");
}

const apiOrigin = "https://graph.instagram.com";
const mediaFields =
  "id,caption,media_type,media_url,permalink,timestamp,thumbnail_url,children{media_type,media_url,thumbnail_url}";

async function instagramFetch(url) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(30_000),
  });
  const body = await response.json().catch(() => null);

  if (!response.ok || body?.error) {
    const errorCode = body?.error?.code ? ` (code ${body.error.code})` : "";
    throw new Error(`Instagram API request failed${errorCode}.`);
  }

  return body;
}

async function fetchRecentMedia() {
  const url = new URL(`${apiOrigin}/${apiVersion}/${encodeURIComponent(userId)}/media`);
  url.searchParams.set("fields", mediaFields);
  url.searchParams.set("limit", "50");

  const body = await instagramFetch(url);
  if (!Array.isArray(body?.data)) {
    throw new Error("Instagram API response did not contain a media list.");
  }
  return body.data;
}

function imageURLFor(media) {
  const type = media.media_type?.toUpperCase();
  if (type === "IMAGE") return media.media_url;
  if (type === "VIDEO") return media.thumbnail_url;

  if (type === "CAROUSEL_ALBUM") {
    const children = media.children?.data ?? [];
    const cover = children.find((child) => child.media_type?.toUpperCase() !== "VIDEO");
    return cover?.media_url ?? children[0]?.thumbnail_url ?? children[0]?.media_url;
  }

  return null;
}

function imageExtension(contentType) {
  const mimeType = contentType.split(";")[0].trim().toLowerCase();
  return {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  }[mimeType];
}

function plainCaption(caption = "") {
  return caption.replace(/\s+/g, " ").trim();
}

async function downloadImage(url, id) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(30_000),
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error(`Could not download image for Instagram media ${id}.`);
  }

  const contentLength = Number(response.headers.get("content-length"));
  if (contentLength > maxImageBytes) {
    throw new Error(`Instagram media ${id} returned an invalid image size.`);
  }

  const extension = imageExtension(response.headers.get("content-type") ?? "");
  if (!extension) {
    throw new Error(`Instagram media ${id} returned an unsupported image format.`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length === 0 || bytes.length > maxImageBytes) {
    throw new Error(`Instagram media ${id} returned an invalid image size.`);
  }

  const filename = `${id.replace(/[^A-Za-z0-9_-]/g, "_")}.${extension}`;
  await writeFile(path.join(imageDirectory, filename), bytes);
  return `images/instagram/${filename}`;
}

const media = (await fetchRecentMedia())
  .filter(
    (post) =>
      post.id &&
      post.timestamp &&
      Number.isFinite(Date.parse(post.timestamp)) &&
      permalinkPattern.test(post.permalink ?? "") &&
      imageURLFor(post),
  )
  .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
  .slice(0, imageLimit);

await mkdir(imageDirectory, { recursive: true });

const posts = [];
for (const post of media) {
  const caption = plainCaption(post.caption);
  const mediaType = post.media_type?.toUpperCase();
  posts.push({
    id: String(post.id),
    published_at: new Date(post.timestamp).toISOString(),
    permalink: post.permalink,
    image: await downloadImage(imageURLFor(post), post.id),
    image_alt: caption || "Publicação no Instagram de Sofia Ximenes Advocacia.",
    ...(caption ? { excerpt: caption.slice(0, 240) } : {}),
    media_type:
      mediaType === "CAROUSEL_ALBUM"
        ? "carousel"
        : mediaType === "VIDEO"
          ? "video"
          : "image",
  });
}

const yaml =
  posts.length === 0
    ? "# Updated by the Instagram sync workflow.\nposts: []\n"
    : `# Updated by the Instagram sync workflow.\nposts:\n${posts
        .map((post) =>
          Object.entries(post)
            .map(
              ([key, value]) =>
                `  ${key}: ${JSON.stringify(value)}`,
            )
            .join("\n"),
        )
        .map((post) => `  - ${post.replaceAll("\n", "\n    ")}`)
        .join("\n")}\n`;

let previousYaml = "";
try {
  previousYaml = await readFile(feedPath, "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

if (yaml !== previousYaml) {
  await writeFile(feedPath, yaml);
  console.log(`Updated Instagram feed with ${posts.length} recent post(s).`);
} else {
  console.log("Instagram feed is already up to date.");
}

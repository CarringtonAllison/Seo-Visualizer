import { Router, type IRouter } from "express";
import { parse } from "node-html-parser";

const router: IRouter = Router();

interface SeoTag {
  name: string;
  value: string;
  status: "good" | "warning" | "missing" | "info";
  feedback: string;
  characterCount?: number;
  minLength?: number;
  maxLength?: number;
}

interface SeoCategory {
  name: string;
  score: number;
  maxScore: number;
  tags: SeoTag[];
}

function clampText(text: string | undefined, maxLen = 100): string {
  if (!text) return "";
  return text.length > maxLen ? text.slice(0, maxLen) + "…" : text;
}

function evaluate(
  tagName: string,
  value: string | undefined,
  min: number,
  max: number,
  missingFeedback: string,
  goodFeedback: string,
  tooShortFeedback: string,
  tooLongFeedback: string,
  points: number
): { tag: SeoTag; score: number } {
  if (!value || value.trim() === "") {
    return {
      tag: {
        name: tagName,
        value: "",
        status: "missing",
        feedback: missingFeedback,
        characterCount: 0,
        minLength: min,
        maxLength: max,
      },
      score: 0,
    };
  }
  const len = value.trim().length;
  if (len < min) {
    return {
      tag: {
        name: tagName,
        value: value.trim(),
        status: "warning",
        feedback: tooShortFeedback,
        characterCount: len,
        minLength: min,
        maxLength: max,
      },
      score: Math.round(points * 0.5),
    };
  }
  if (len > max) {
    return {
      tag: {
        name: tagName,
        value: value.trim(),
        status: "warning",
        feedback: tooLongFeedback,
        characterCount: len,
        minLength: min,
        maxLength: max,
      },
      score: Math.round(points * 0.7),
    };
  }
  return {
    tag: {
      name: tagName,
      value: value.trim(),
      status: "good",
      feedback: goodFeedback,
      characterCount: len,
      minLength: min,
      maxLength: max,
    },
    score: points,
  };
}

function evaluatePresence(
  tagName: string,
  value: string | undefined,
  missingFeedback: string,
  goodFeedback: string,
  points: number
): { tag: SeoTag; score: number } {
  if (!value || value.trim() === "") {
    return {
      tag: { name: tagName, value: "", status: "missing", feedback: missingFeedback },
      score: 0,
    };
  }
  return {
    tag: { name: tagName, value: value.trim(), status: "good", feedback: goodFeedback },
    score: points,
  };
}

function normalizeUrl(inputUrl: string): string {
  let url = inputUrl.trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }
  return url;
}

router.post("/analyze", async (req, res) => {
  const { url: rawUrl, html: rawHtml } = req.body as { url?: string; html?: string };

  if (!rawUrl || typeof rawUrl !== "string" || rawUrl.trim() === "") {
    res.status(400).json({ error: "bad_request", message: "URL is required" });
    return;
  }

  if (!rawHtml || typeof rawHtml !== "string" || rawHtml.trim() === "") {
    res.status(400).json({ error: "bad_request", message: "HTML content is required" });
    return;
  }

  let url: string;
  try {
    url = normalizeUrl(rawUrl);
    new URL(url); // validate
  } catch {
    res.status(400).json({ error: "bad_request", message: "Invalid URL provided" });
    return;
  }

  const html = rawHtml;

  const root = parse(html);
  const head = root.querySelector("head");

  function getMeta(name: string): string | undefined {
    const el =
      head?.querySelector(`meta[name="${name}"]`) ||
      head?.querySelector(`meta[property="${name}"]`) ||
      head?.querySelector(`meta[name="${name.toLowerCase()}"]`) ||
      head?.querySelector(`meta[property="${name.toLowerCase()}"]`);
    return el?.getAttribute("content") ?? undefined;
  }

  function getLink(rel: string): string | undefined {
    return head?.querySelector(`link[rel="${rel}"]`)?.getAttribute("href") ?? undefined;
  }

  const rawTags: Record<string, string> = {};

  // Collect title
  const titleEl = head?.querySelector("title");
  const titleText = titleEl?.text?.trim();
  if (titleText) rawTags["title"] = titleText;

  // Collect all meta tags
  const metaEls = head?.querySelectorAll("meta") ?? [];
  for (const el of metaEls) {
    const key = el.getAttribute("name") || el.getAttribute("property") || el.getAttribute("http-equiv");
    const value = el.getAttribute("content");
    if (key && value) rawTags[key] = value;
  }

  // Also collect canonical
  const canonicalHref = getLink("canonical");
  if (canonicalHref) rawTags["canonical"] = canonicalHref;

  const robots = getMeta("robots");
  if (robots) rawTags["robots"] = robots;

  // ---- Basic SEO ----
  const basicTags: SeoTag[] = [];
  let basicScore = 0;
  const basicMax = 40;

  const titleResult = evaluate(
    "Title",
    titleText,
    30,
    60,
    "Title tag is missing. This is critical for SEO.",
    "Title length is ideal for SEO.",
    "Title is too short. Aim for 30–60 characters.",
    "Title is too long and may be truncated in search results. Keep under 60 characters.",
    15
  );
  basicTags.push(titleResult.tag);
  basicScore += titleResult.score;

  const descResult = evaluate(
    "Meta Description",
    getMeta("description"),
    120,
    160,
    "Meta description is missing. Add one to improve click-through rates.",
    "Meta description length is ideal.",
    "Meta description is too short. Aim for 120–160 characters.",
    "Meta description is too long and will be truncated. Keep under 160 characters.",
    15
  );
  basicTags.push(descResult.tag);
  basicScore += descResult.score;

  const canonicalResult = evaluatePresence(
    "Canonical URL",
    canonicalHref,
    "Canonical tag is missing. Add one to prevent duplicate content issues.",
    "Canonical tag is present.",
    5
  );
  basicTags.push(canonicalResult.tag);
  basicScore += canonicalResult.score;

  const robotsVal = getMeta("robots");
  const robotsTag: SeoTag = robotsVal
    ? {
        name: "Robots",
        value: robotsVal,
        status: robotsVal.toLowerCase().includes("noindex") ? "warning" : "good",
        feedback: robotsVal.toLowerCase().includes("noindex")
          ? "Page is set to noindex — it will not appear in search results."
          : "Robots tag is configured correctly.",
      }
    : {
        name: "Robots",
        value: "",
        status: "info",
        feedback: "No robots meta tag found. Defaults to index, follow.",
      };
  basicTags.push(robotsTag);
  basicScore += robotsVal && !robotsVal.toLowerCase().includes("noindex") ? 5 : robotsVal ? 2 : 3;

  // ---- Open Graph ----
  const ogTags: SeoTag[] = [];
  let ogScore = 0;
  const ogMax = 30;

  const ogTitle = getMeta("og:title");
  const ogTitleResult = evaluate(
    "og:title",
    ogTitle,
    15,
    95,
    "og:title is missing. Required for Facebook/LinkedIn link previews.",
    "og:title is present and a good length.",
    "og:title is very short. Consider a more descriptive title.",
    "og:title is quite long and may be truncated in social previews.",
    8
  );
  ogTags.push(ogTitleResult.tag);
  ogScore += ogTitleResult.score;

  const ogDesc = getMeta("og:description");
  const ogDescResult = evaluate(
    "og:description",
    ogDesc,
    50,
    200,
    "og:description is missing. Add it for better social sharing previews.",
    "og:description is present and well-sized.",
    "og:description is very short.",
    "og:description may be truncated in some social previews.",
    7
  );
  ogTags.push(ogDescResult.tag);
  ogScore += ogDescResult.score;

  const ogImage = getMeta("og:image");
  const ogImageResult = evaluatePresence(
    "og:image",
    ogImage,
    "og:image is missing. Social platforms will choose a random image or none.",
    "og:image is set. Pages with images get much higher engagement.",
    8
  );
  ogTags.push(ogImageResult.tag);
  ogScore += ogImageResult.score;

  const ogType = getMeta("og:type");
  const ogTypeResult = evaluatePresence(
    "og:type",
    ogType,
    "og:type is not set. Recommended to set to 'website' or appropriate type.",
    `og:type is set to "${ogType}".`,
    4
  );
  ogTags.push(ogTypeResult.tag);
  ogScore += ogTypeResult.score;

  const ogUrl = getMeta("og:url");
  const ogUrlResult = evaluatePresence(
    "og:url",
    ogUrl,
    "og:url is missing. It helps social platforms with canonical URL identification.",
    "og:url is present.",
    3
  );
  ogTags.push(ogUrlResult.tag);
  ogScore += ogUrlResult.score;

  // ---- Twitter Cards ----
  const twitterTags: SeoTag[] = [];
  let twitterScore = 0;
  const twitterMax = 20;

  const twitterCard = getMeta("twitter:card");
  const twitterCardResult: { tag: SeoTag; score: number } = twitterCard
    ? {
        tag: {
          name: "twitter:card",
          value: twitterCard,
          status: "good",
          feedback: `twitter:card is set to "${twitterCard}". "summary_large_image" gives the best visual impact.`,
        },
        score: 8,
      }
    : {
        tag: {
          name: "twitter:card",
          value: "",
          status: "missing",
          feedback: "twitter:card is missing. Twitter/X will not show a rich preview card.",
        },
        score: 0,
      };
  twitterTags.push(twitterCardResult.tag);
  twitterScore += twitterCardResult.score;

  const twitterTitle = getMeta("twitter:title");
  const twitterTitleResult = evaluatePresence(
    "twitter:title",
    twitterTitle,
    "twitter:title is missing. Falls back to og:title if present.",
    "twitter:title is set.",
    4
  );
  twitterTags.push(twitterTitleResult.tag);
  twitterScore += twitterTitleResult.score;

  const twitterDesc = getMeta("twitter:description");
  const twitterDescResult = evaluatePresence(
    "twitter:description",
    twitterDesc,
    "twitter:description is missing. Falls back to og:description if present.",
    "twitter:description is set.",
    4
  );
  twitterTags.push(twitterDescResult.tag);
  twitterScore += twitterDescResult.score;

  const twitterImage = getMeta("twitter:image");
  const twitterImageResult = evaluatePresence(
    "twitter:image",
    twitterImage,
    "twitter:image is missing. Falls back to og:image if set.",
    "twitter:image is present.",
    4
  );
  twitterTags.push(twitterImageResult.tag);
  twitterScore += twitterImageResult.score;

  // ---- Technical ----
  const techTags: SeoTag[] = [];
  let techScore = 0;
  const techMax = 10;

  const viewport = getMeta("viewport");
  const viewportResult = evaluatePresence(
    "Viewport",
    viewport,
    "Viewport meta tag is missing. This is essential for mobile-friendliness.",
    "Viewport meta tag is present — page is mobile-friendly.",
    5
  );
  techTags.push(viewportResult.tag);
  techScore += viewportResult.score;

  const charset = head?.querySelector("meta[charset]")?.getAttribute("charset");
  const charsetResult = evaluatePresence(
    "Charset",
    charset,
    "Charset meta tag is missing. Recommended to set UTF-8.",
    `Charset is declared as "${charset}".`,
    3
  );
  techTags.push(charsetResult.tag);
  techScore += charsetResult.score;

  const htmlLang = root.querySelector("html")?.getAttribute("lang");
  const langResult = evaluatePresence(
    "HTML Lang attribute",
    htmlLang,
    "The <html> lang attribute is missing. It helps search engines understand the page language.",
    `Language is set to "${htmlLang}".`,
    2
  );
  techTags.push(langResult.tag);
  techScore += langResult.score;

  const overallScore = basicScore + ogScore + twitterScore + techScore;
  const maxScore = basicMax + ogMax + twitterMax + techMax;

  const categories: SeoCategory[] = [
    { name: "Basic SEO", score: basicScore, maxScore: basicMax, tags: basicTags },
    { name: "Open Graph", score: ogScore, maxScore: ogMax, tags: ogTags },
    { name: "Twitter Cards", score: twitterScore, maxScore: twitterMax, tags: twitterTags },
    { name: "Technical", score: techScore, maxScore: techMax, tags: techTags },
  ];

  const parsedUrl = new URL(url);
  const displayUrl = `${parsedUrl.hostname}${parsedUrl.pathname}`;

  const googleTitle = clampText(titleText || ogTitle || "Untitled", 60);
  const googleDesc = clampText(
    getMeta("description") || ogDesc || "No description available.",
    160
  );
  const googleUrl = canonicalHref || url;
  const faviconUrl = getLink("icon") || getLink("shortcut icon") || `${parsedUrl.origin}/favicon.ico`;

  const twitterPreviewTitle = twitterTitle || ogTitle || titleText || "";
  const twitterPreviewDesc = twitterDesc || ogDesc || getMeta("description") || "";
  const twitterPreviewImage = twitterImage || ogImage || "";
  const twitterSiteName = getMeta("twitter:site") || getMeta("og:site_name") || parsedUrl.hostname;
  const twitterCreator = getMeta("twitter:creator") || "";

  const fbTitle = ogTitle || titleText || "";
  const fbDesc = ogDesc || getMeta("description") || "";
  const fbImage = ogImage || "";
  const fbSiteName = getMeta("og:site_name") || parsedUrl.hostname;

  res.json({
    url,
    fetchedAt: new Date().toISOString(),
    overallScore,
    maxScore,
    categories,
    googlePreview: {
      title: googleTitle,
      description: googleDesc,
      url: clampText(displayUrl, 80),
      faviconUrl,
    },
    twitterPreview: {
      cardType: twitterCard || "summary",
      title: twitterPreviewTitle,
      description: twitterPreviewDesc,
      imageUrl: twitterPreviewImage,
      siteName: twitterSiteName,
      creatorHandle: twitterCreator,
    },
    facebookPreview: {
      title: fbTitle,
      description: fbDesc,
      imageUrl: fbImage,
      siteName: fbSiteName,
      url: clampText(displayUrl, 80),
    },
    rawTags,
  });
});

export default router;

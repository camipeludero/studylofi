export type CustomFont = {
  url: string;
  /** CSS font-family to use */
  family: string;
  /** Shown in the dropdown */
  label: string;
  kind: "stylesheet" | "file";
};

export const CUSTOM_FONT_KEY = "studylofi.customFont";
const FILE_FAMILY = "studylofi custom";
const LINK_ID = "studylofi-custom-font";

/** Validates a pasted font URL. Stylesheets are limited to Google Fonts to avoid arbitrary CSS injection. */
export function parseFontUrl(input: string): CustomFont | { error: string } {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return { error: "That doesn't look like a link" };
  }
  if (url.protocol !== "https:") return { error: "Use an https link" };

  if (url.hostname === "fonts.googleapis.com" && url.pathname.startsWith("/css")) {
    const family = url.searchParams.get("family")?.split(":")[0]?.trim();
    if (!family) return { error: "The Google Fonts link has no family" };
    return { url: url.href, family, label: family, kind: "stylesheet" };
  }

  const file = url.pathname.match(/([^/]+)\.(woff2?|ttf|otf)$/i);
  if (file) return { url: url.href, family: FILE_FAMILY, label: decodeURIComponent(file[1]!), kind: "file" };

  return { error: "Paste a Google Fonts link or a .woff2 / .woff / .ttf / .otf file" };
}

function loadStylesheet(href: string) {
  let link = document.getElementById(LINK_ID) as HTMLLinkElement | null;
  if (link?.href === href) return Promise.resolve();
  link ??= Object.assign(document.createElement("link"), { id: LINK_ID, rel: "stylesheet" });
  return new Promise<void>((resolve, reject) => {
    link.onload = () => resolve();
    link.onerror = () => reject(new Error("Couldn't load that font"));
    link.href = href;
    document.head.append(link);
  });
}

/** Loads the font and resolves once it is usable; rejects with a readable message. */
export async function loadCustomFont(font: CustomFont): Promise<void> {
  if (font.kind === "stylesheet") {
    await loadStylesheet(font.url);
    const faces = await document.fonts.load(`16px "${font.family}"`);
    if (faces.length === 0) throw new Error(`"${font.family}" wasn't found in that link`);
    return;
  }
  const face = new FontFace(font.family, `url("${font.url}")`);
  try {
    document.fonts.add(await face.load());
  } catch {
    throw new Error("Couldn't load that font file");
  }
}

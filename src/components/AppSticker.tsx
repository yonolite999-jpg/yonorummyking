import { TAG_LABELS, type Tag } from "@/lib/apps-data";

/** Small sticker shown on the corner of an app icon; the parent must be position: relative. */
export function AppSticker({ tag }: { tag: Tag | undefined }) {
  if (!tag) return null;
  return <span className={`app-sticker app-sticker-${tag}`}>{TAG_LABELS[tag]}</span>;
}

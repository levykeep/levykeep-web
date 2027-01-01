import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";

const DOCS = join(process.cwd(), "../../docs");

/** Pages in the order SUMMARY.md lists them. GitBook reads the same file. */
export function docsIndex(): { slug: string; title: string }[] {
  const summary = readFileSync(join(DOCS, "SUMMARY.md"), "utf8");
  return [...summary.matchAll(/^\* \[(.+?)\]\((.+?)\.md\)$/gm)].map(([, title, file]) => ({
    slug: file === "README" ? "introduction" : file!,
    title: title!,
  }));
}

export function renderDoc(slug: string): string {
  const markdown = readFileSync(join(DOCS, `${slug === "introduction" ? "README" : slug}.md`), "utf8");
  const html = marked.parse(markdown, { async: false });
  return html.replace(/href="([a-z-]+|README)\.md(#[^"]*)?"/g, (_, file: string, hash = "") => `href="../${file === "README" ? "introduction" : file}/${hash}"`);
}

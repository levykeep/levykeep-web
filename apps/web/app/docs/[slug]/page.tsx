import type { Metadata } from "next";
import Link from "next/link";
import { docsIndex, renderDoc } from "@/lib/docs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return docsIndex().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: docsIndex().find((page) => page.slug === slug)?.title };
}

export default async function DocsPage({ params }: Props) {
  const { slug } = await params;
  return (
    <div className="docs">
      <aside>
        <nav aria-label="Docs">
          <ul>
            {docsIndex().map((page) => (
              <li key={page.slug}><Link href={`/docs/${page.slug}/`} aria-current={page.slug === slug ? "page" : undefined}>{page.title}</Link></li>
            ))}
          </ul>
        </nav>
      </aside>
      {/* The Markdown comes from this repository, never from visitors. */}
      <article className="prose" dangerouslySetInnerHTML={{ __html: renderDoc(slug) }} />
    </div>
  );
}

import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Image from 'next/image';
import Link from 'next/link';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { type Locale } from '@/i18n/config';
import { localizeBlogHref } from '@/lib/blog';

function createComponents(locale: Locale): MDXRemoteProps['components'] {
  return {
  h2: ({ children, ...props }) => (
    <h2
      className="mb-4 mt-10 font-head text-2xl font-bold text-black md:text-3xl scroll-mt-28"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3
      className="mb-3 mt-7 font-head text-xl font-bold text-black md:text-2xl scroll-mt-28"
      {...props}
    >
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p className="mb-5 text-base leading-8 text-black/80" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul className="mb-5 ms-6 list-disc space-y-2 text-base leading-7 text-black/80" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="mb-5 ms-6 list-decimal space-y-2 text-base leading-7 text-black/80" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="leading-relaxed" {...props}>
      {children}
    </li>
  ),
  a: ({ href, children, ...props }) => {
    const isInternal = href?.startsWith('/') || href?.startsWith('#');
    if (isInternal) {
      return (
        <Link
          href={href ? localizeBlogHref(locale, href) : '#'}
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/75 transition-colors"
          {...props}
        >
          {children}
        </Link>
      );
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-primary underline underline-offset-4 hover:text-primary/75 transition-colors"
        {...props}
      >
        {children}
      </a>
    );
  },
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-black" {...props}>
      {children}
    </strong>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="my-6 border-s-4 border-primary/30 ps-5 italic text-black/70"
      {...props}
    >
      {children}
    </blockquote>
  ),
  table: ({ children, ...props }) => (
    <div className="mb-6 overflow-x-auto rounded-xl border border-primary/15 bg-white/60">
      <table className="w-full min-w-[480px] border-collapse text-start text-sm text-black/80 md:text-base" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }) => (
    <th className="border-b border-primary/15 px-4 py-3 text-start align-bottom font-semibold text-black" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td className="border-t border-primary/10 px-4 py-3 text-start align-top" {...props}>
      {children}
    </td>
  ),
  hr: () => <hr className="my-10 border-t border-primary/15" />,
  img: ({ src, alt }) => (
    <span className="my-6 block overflow-hidden rounded-xl">
      <Image
        src={src ?? ''}
        alt={alt ?? ''}
        width={800}
        height={450}
        className="w-full object-cover"
      />
    </span>
  ),
  };
}

interface MdxContentProps {
  source: string;
  locale: Locale;
}

export default async function MdxContent({ source, locale }: MdxContentProps) {
  return (
    <div className="prose-custom">
      <MDXRemote
        source={source}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [
              rehypeSlug,
              [rehypeAutolinkHeadings, { behavior: 'wrap' }],
            ],
          },
        }}
        components={createComponents(locale)}
      />
    </div>
  );
}

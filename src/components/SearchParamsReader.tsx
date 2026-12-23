'use client';

import { useSearchParams } from 'next/navigation';

import { Suspense, useEffect } from 'react';

interface SearchParamsReaderProps {
  onRead: (params: URLSearchParams) => void;
}

function Reader({ onRead }: SearchParamsReaderProps) {
  const searchParams = useSearchParams();

  useEffect(() => {
    onRead(new URLSearchParams(searchParams.toString()));
  }, [onRead, searchParams]);

  return null;
}

/**
 * Hands the query string to a static page after hydration. Renders nothing, alone in its Suspense
 * boundary: called in the page itself, useSearchParams would remove the content from the HTML.
 */
export default function SearchParamsReader(props: SearchParamsReaderProps) {
  return (
    <Suspense fallback={null}>
      <Reader {...props} />
    </Suspense>
  );
}

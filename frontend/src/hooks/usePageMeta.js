import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pageMeta } from '../config/pageMeta';

/** Sets the tab title and description for the current public page. */
export function usePageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { title, description } = pageMeta(pathname);
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description);
  }, [pathname]);
}

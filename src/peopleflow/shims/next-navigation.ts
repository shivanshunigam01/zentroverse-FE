import {
  useLocation,
  useNavigate,
  useParams as useRouterParams,
  useSearchParams as useRouterSearchParams,
} from "react-router-dom";

type NavigateOptions = {
  scroll?: boolean;
  replace?: boolean;
};

export function useRouter() {
  const navigate = useNavigate();
  const location = useLocation();

  return {
    push: (href: string, _options?: NavigateOptions) => navigate(href),
    replace: (href: string, _options?: NavigateOptions) => navigate(href, { replace: true }),
    back: () => navigate(-1),
    forward: () => navigate(1),
    refresh: () => navigate(0),
    prefetch: () => undefined,
    pathname: location.pathname,
  };
}

export function usePathname() {
  return useLocation().pathname;
}

export function useSearchParams() {
  const [params] = useRouterSearchParams();
  return params;
}

export function useParams<T extends Record<string, string>>() {
  return useRouterParams() as T;
}

export function redirect(href: string): never {
  window.location.replace(href);
  throw new Error(`Redirecting to ${href}`);
}

export function notFound(): never {
  throw new Error("Not found");
}

// Déclarations pour les modules Next.js (fallback si les types du package ne sont pas résolus)
declare module 'next' {
  export interface Metadata {
    title?: string;
    description?: string;
    [key: string]: unknown;
  }
  export interface Viewport {
    width?: string | number;
    height?: string | number;
    [key: string]: unknown;
  }
  export interface StaticImageData {
    src: string;
    height: number;
    width: number;
    blurDataURL?: string;
  }
}

declare module 'next/dist/lib/metadata/types/metadata-interface.js' {
  import type { Metadata, Viewport } from 'next';
  export type ResolvingMetadata = (props: unknown) => Promise<Metadata>;
  export type ResolvingViewport = (props: unknown) => Promise<Viewport>;
}

// next/server et next/server.js (fichiers générés)
declare module 'next/server' {
  export interface NextRequest extends Request {
    nextUrl: URL;
    cookies: { getAll(): { name: string; value: string }[]; get(name: string): { value: string } | undefined };
  }
  export class NextResponse extends Response {
    cookies: { set(name: string, value: string, options?: object): void };
    static redirect(url: string | URL, status?: number): NextResponse;
    static json(body: unknown, init?: ResponseInit): NextResponse;
    static next(init?: ResponseInit & { request?: NextRequest }): NextResponse;
  }
}
declare module 'next/server.js' {
  export type { NextRequest, NextResponse } from 'next/server';
  export const NextResponse: import('next/server').NextResponse;
}

// Fallback si les types Next.js ne sont pas résolus (ex. next/link, next/image)
declare module 'next/link' {
  import type { FC, AnchorHTMLAttributes } from 'react';
  interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    href: string;
    prefetch?: boolean;
    replace?: boolean;
    scroll?: boolean;
  }
  const Link: FC<LinkProps>;
  export default Link;
}

declare module 'next/image' {
  import type { ImgHTMLAttributes } from 'react';
  interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    src: string | import('next').StaticImageData;
    alt: string;
    width?: number;
    height?: number;
    fill?: boolean;
    priority?: boolean;
    placeholder?: 'blur' | 'empty';
    blurDataURL?: string;
  }
  const Image: import('react').FC<ImageProps>;
  export default Image;
}

declare module 'next/navigation' {
  export function useRouter(): {
    push: (href: string) => void;
    replace: (href: string) => void;
    back: () => void;
    refresh: () => void;
    prefetch: (href: string) => void;
  };
  export function usePathname(): string;
  export function redirect(url: string): never;
  export function notFound(): never;
}

declare module 'next/headers' {
  export function cookies(): {
    get: (name: string) => { value: string } | undefined;
    set: (name: string, value: string, options?: object) => void;
    delete: (name: string) => void;
    getAll: () => { name: string; value: string }[];
    has: (name: string) => boolean;
  };
}

declare module 'next/cache' {
  export function revalidatePath(path: string): void;
}

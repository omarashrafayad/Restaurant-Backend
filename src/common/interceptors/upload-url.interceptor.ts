import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, Observable } from 'rxjs';
import { baseUrl } from '../utils/url.util.js';

/** Response keys that hold an uploaded image path. */
const IMAGE_KEYS = new Set(['image', 'imageCover', 'images', 'profileImg', 'banner']);

/** Folder used for legacy values that were stored as a bare file name. */
const LEGACY_FOLDERS: Record<string, string> = {
  profileImg: 'user',
  imageCover: 'products',
  images: 'products',
  banner: 'promotions',
};

function toUrl(key: string, value: unknown, parentKey?: string, node?: any): unknown {
  if (typeof value !== 'string' || !value || /^https?:\/\//i.test(value)) return value;

  // 1. If it's already a relative path with subfolder (e.g. "products/xyz.jpeg", "categories/abc.jpeg")
  if (value.includes('/')) {
    return `${baseUrl()}/uploads/${value.replace(/^\/+/, '')}`;
  }

  // 2. Bare filename (e.g. "category-xxx.jpeg", "brands-xxx.jpeg", "category.png", "apple.png")
  let folder = LEGACY_FOLDERS[key];
  if (!folder && key === 'image') {
    if (
      parentKey === 'brand' ||
      value.toLowerCase().includes('brand') ||
      value.toLowerCase().includes('apple')
    ) {
      folder = 'brands';
    } else {
      folder = 'categories';
    }
  }

  return folder ? `${baseUrl()}/uploads/${folder}/${value}` : `${baseUrl()}/uploads/${value}`;
}

function walk(node: any, parentKey?: string): any {
  if (Array.isArray(node)) return node.map((item) => walk(item, parentKey));
  if (!node || typeof node !== 'object') return node;
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (IMAGE_KEYS.has(key)) {
      node[key] = Array.isArray(value)
        ? value.map((v) => toUrl(key, v, parentKey, node))
        : toUrl(key, value, parentKey, node);
    } else if (value && typeof value === 'object') {
      node[key] = walk(value, key);
    }
  }
  return node;
}

/**
 * Images are stored as relative paths (`products/x.jpeg`) so the API can move
 * between domains/CDNs; this turns them into absolute URLs on the way out,
 * for lean and hydrated documents alike.
 */
@Injectable()
export class UploadUrlInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() !== 'http') return next.handle();
    return next.handle().pipe(
      map((body) => {
        if (body === undefined || body === null || typeof body !== 'object') return body;
        // Normalise mongoose documents / ObjectIds / Dates to plain JSON first.
        return walk(JSON.parse(JSON.stringify(body)));
      }),
    );
  }
}

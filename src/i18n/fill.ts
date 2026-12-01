/** "{city} is {mi}" → filled. Client-safe (no dictionary imports). */
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

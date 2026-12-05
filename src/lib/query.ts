export type Query = Record<string, string | string[] | undefined>;

export function first(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
}

export async function readFlash(searchParams: Promise<Query>) {
  const params = await searchParams;
  return { notice: first(params.notice), error: first(params.error), q: first(params.q), stage: first(params.stage) };
}

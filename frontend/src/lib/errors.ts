export const getErrorMessage = (err: unknown, fallback: string) => {
  const data = (err as { data?: { error?: string } })?.data;
  return data?.error || fallback;
};

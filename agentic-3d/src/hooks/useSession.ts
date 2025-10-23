import useSWR from "swr";
import { SessionUser } from "@/types";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((res) => res.json());

export function useSession() {
  const { data, error, isLoading, mutate } = useSWR<{ user: SessionUser | null }>(
    "/api/auth/session",
    fetcher,
    { refreshInterval: 60000 }
  );

  return {
    user: data?.user ?? null,
    isLoading,
    error,
    mutate,
  };
}

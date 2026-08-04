import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";

/**
 * Avatars live in a private bucket, so a stored path needs signing before it
 * can be rendered. External URLs (Google profile pictures) pass through.
 */
export function useAvatarUrl(avatarPath: string | null | undefined) {
  const { data } = useQuery({
    queryKey: ["avatar-url", avatarPath],
    enabled: Boolean(avatarPath) && !avatarPath!.startsWith("http"),
    staleTime: 45 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("avatars")
        .createSignedUrl(avatarPath!, 60 * 60);
      if (error) return null;
      return data?.signedUrl ?? null;
    },
  });

  if (!avatarPath) return null;
  if (avatarPath.startsWith("http")) return avatarPath;
  return data ?? null;
}

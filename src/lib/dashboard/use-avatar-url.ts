import { useQuery } from "@tanstack/react-query";
import { ref, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase/client";

/**
 * Avatars live in Firebase Storage. External URLs (Google profile pictures) pass through.
 */
export function useAvatarUrl(avatarPath: string | null | undefined) {
  const { data } = useQuery({
    queryKey: ["avatar-url", avatarPath],
    enabled: Boolean(avatarPath) && !avatarPath!.startsWith("http"),
    staleTime: 45 * 60 * 1000,
    queryFn: async () => {
      try {
        const storageRef = ref(storage, avatarPath!);
        return await getDownloadURL(storageRef);
      } catch {
        return null;
      }
    },
  });

  if (!avatarPath) return null;
  if (avatarPath.startsWith("http")) return avatarPath;
  return data ?? null;
}

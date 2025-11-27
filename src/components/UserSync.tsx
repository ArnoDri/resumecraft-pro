"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useRef } from "react";

export function UserSync() {
  const { user, isLoaded, isSignedIn } = useUser();
  const syncUser = useMutation(api.users.syncUser);
  const hasSynced = useRef(false);

  useEffect(() => {
    // Only sync once per session when user is loaded and signed in
    if (isLoaded && isSignedIn && user && !hasSynced.current) {
      hasSynced.current = true;

      // Pass all user data from Clerk to Convex
      syncUser({
        clerkId: user.id,
        email: user.primaryEmailAddress?.emailAddress || "",
        name: user.fullName || user.firstName || undefined,
        imageUrl: user.imageUrl || undefined,
      })
        .then(() => {
          console.log("User synced to Convex:", user.id);
        })
        .catch((error) => {
          console.error("Failed to sync user:", error);
          // Reset so it can retry
          hasSynced.current = false;
        });
    }

    // Reset when user signs out
    if (isLoaded && !isSignedIn) {
      hasSynced.current = false;
    }
  }, [isLoaded, isSignedIn, user, syncUser]);

  return null; // This component doesn't render anything
}
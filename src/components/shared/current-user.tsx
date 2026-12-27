"use client";

import { createContext, Suspense, use, type ComponentProps, type ReactNode } from "react";

import { Avatar } from "@/components/kit/badges";
import type { CurrentUser } from "@/lib/current-user";

const CurrentUserContext = createContext<Promise<CurrentUser> | null>(null);

/** Set by the admin and staff layouts. The promise isn't awaited, so the page doesn't wait for it. */
export function CurrentUserProvider({
  user,
  children,
}: {
  user: Promise<CurrentUser>;
  children: ReactNode;
}) {
  return <CurrentUserContext value={user}>{children}</CurrentUserContext>;
}

/** The signed-in person. Suspends while loading, so call it below a <Suspense>. */
export function useCurrentUser(): CurrentUser {
  const user = use(CurrentUserContext);
  if (!user) throw new Error("useCurrentUser needs a CurrentUserProvider above it");
  return use(user);
}

type TextField = "name" | "firstName" | "role" | "email" | "contact";

function UserTextValue({ field }: { field: TextField }) {
  const u = useCurrentUser();
  return field === "contact" ? [u.role, u.phone, u.email].filter(Boolean).join(" · ") : u[field];
}

/** One detail of the signed-in person, as plain text. "contact" is role · phone · email. */
export function UserText({ field }: { field: TextField }) {
  return (
    <Suspense fallback={<span aria-hidden="true">…</span>}>
      <UserTextValue field={field} />
    </Suspense>
  );
}

type AvatarProps = Pick<ComponentProps<typeof Avatar>, "size" | "className">;

function UserAvatarValue(props: AvatarProps) {
  const u = useCurrentUser();
  return <Avatar initials={u.initials} tone={u.isAdmin ? "navy" : "info"} {...props} />;
}

export function UserAvatar(props: AvatarProps) {
  return (
    <Suspense fallback={<Avatar initials="" tone="navy" {...props} />}>
      <UserAvatarValue {...props} />
    </Suspense>
  );
}

import { redirect } from "next/navigation";

// The root opens the sign-in page; proxy.ts sends signed-in users on to their area.
export default function Home() {
  redirect("/login");
}

import { redirect } from "next/navigation";

// No auth yet: the root simply opens the sign-in page.
export default function Home() {
  redirect("/login");
}

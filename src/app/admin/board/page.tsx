import type { Metadata } from "next";

import { BoardScreen } from "@/components/admin/board-screen";

export const metadata: Metadata = { title: "Task board" };

export default function TaskBoardPage() {
  return <BoardScreen />;
}

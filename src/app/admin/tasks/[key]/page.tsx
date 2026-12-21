import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TaskEditor } from "@/components/admin/task-editor";
import { boardTasks, getTask } from "@/lib/admin-data";

export function generateStaticParams() {
  return boardTasks.map((t) => ({ key: t.key }));
}

export async function generateMetadata(
  props: PageProps<"/admin/tasks/[key]">,
): Promise<Metadata> {
  const { key } = await props.params;
  return { title: getTask(key)?.key ?? "Task" };
}

export default async function TaskDetailPage(
  props: PageProps<"/admin/tasks/[key]">,
) {
  const { key } = await props.params;
  const task = getTask(key);
  if (!task) notFound();
  return <TaskEditor task={task} />;
}

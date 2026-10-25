import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { TasksView } from "@/components/tasks/tasks-view";

export default function TasksPage() {
  return (
    <Suspense fallback={<Spinner label="Loading tasks" />}>
      <TasksView />
    </Suspense>
  );
}

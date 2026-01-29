import { Layout } from "@/components/Layout";
import { useTasks } from "@/hooks/use-tasks";
import { TaskCard } from "@/components/TaskCard";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function Tasks() {
  const { tasks, isLoading, updateTask, deleteTask } = useTasks();

  const todoTasks = tasks?.filter(t => t.status !== "completed") || [];
  const completedTasks = tasks?.filter(t => t.status === "completed") || [];

  return (
    <Layout>
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Task Board</h1>
          <p className="text-muted-foreground mt-1">Manage your workload without the stress.</p>
        </div>
        <div className="hidden md:block">
          <CreateTaskDialog />
        </div>
      </header>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        {/* To Do Column */}
        <section className="space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary" />
            To Do 
            <span className="text-muted-foreground font-normal text-sm ml-auto">{todoTasks.length}</span>
          </h2>

          <div className="space-y-4">
            {isLoading ? (
              [1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)
            ) : todoTasks.length > 0 ? (
              todoTasks.map((task) => (
                <motion.div layout key={task.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <TaskCard task={task} onUpdate={updateTask} onDelete={deleteTask} />
                </motion.div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm italic py-8 text-center bg-muted/20 rounded-xl">
                Nothing to do yet.
              </p>
            )}
          </div>
        </section>

        {/* Completed Column */}
        <section className="space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2 text-muted-foreground">
            <span className="w-3 h-3 rounded-full bg-muted-foreground/30" />
            Done
            <span className="text-muted-foreground font-normal text-sm ml-auto">{completedTasks.length}</span>
          </h2>

          <div className="space-y-4">
            {isLoading ? (
              <Skeleton className="h-32 w-full rounded-2xl" />
            ) : (
              completedTasks.map((task) => (
                <motion.div layout key={task.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <TaskCard task={task} onUpdate={updateTask} onDelete={deleteTask} />
                </motion.div>
              ))
            )}
          </div>
        </section>
      </div>
      
      {/* Mobile FAB */}
      <div className="fixed bottom-8 right-8 z-50 md:hidden">
        <CreateTaskDialog />
      </div>
    </Layout>
  );
}

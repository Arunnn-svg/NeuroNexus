import { Layout } from "@/components/Layout";
import { useTasks } from "@/hooks/use-tasks";
import { useProfile } from "@/hooks/use-profile";
import { TaskCard } from "@/components/TaskCard";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Focus, Coffee } from "lucide-react";

export default function Home() {
  const { tasks, isLoading, updateTask, deleteTask } = useTasks();
  const { profile } = useProfile();

  // Focus Algorithm: High priority tasks first, then closest due date (not implemented yet), then position
  const todoTasks = tasks?.filter(t => t.status !== "completed") || [];
  const focusTask = todoTasks.find(t => t.priority === "high") || todoTasks[0];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-12">
        {/* Header Greeting */}
        <header className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground">
            Hi, {profile?.displayName?.split(" ")[0] || "Friend"}
          </h1>
          <p className="text-xl text-muted-foreground">
            Ready to tackle one thing at a time?
          </p>
        </header>

        {/* Focus Zone */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-primary font-bold uppercase tracking-widest text-sm">
            <Focus size={16} /> Current Focus
          </div>

          {isLoading ? (
            <Skeleton className="h-64 w-full rounded-3xl" />
          ) : focusTask ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="relative">
                {/* Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent opacity-30 blur-2xl rounded-3xl -z-10" />
                
                <div className="bg-card rounded-3xl p-8 md:p-10 border border-primary/20 shadow-2xl">
                  <div className="space-y-6">
                    <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                      {focusTask.title}
                    </h2>
                    {focusTask.description && (
                      <p className="text-lg text-muted-foreground leading-relaxed">
                        {focusTask.description}
                      </p>
                    )}
                    
                    <div className="pt-6 flex flex-wrap gap-4">
                      <button
                        onClick={() => updateTask({ id: focusTask.id, status: "completed" })}
                        className="flex-1 bg-primary text-primary-foreground px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95"
                      >
                        Complete Task
                      </button>
                      
                      {/* Only show skip if there are other tasks */}
                      {todoTasks.length > 1 && (
                         <button 
                           onClick={() => {
                             // Simple skip logic: demote priority or move to end (conceptual for now)
                             // Ideally we'd rotate position index
                           }}
                           className="px-6 py-4 rounded-xl font-medium text-muted-foreground hover:bg-muted transition-colors"
                         >
                           Skip for Now
                         </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <EmptyState />
          )}
        </section>

        {/* Quick Add */}
        <div className="fixed bottom-8 right-8 z-50 md:hidden">
          <CreateTaskDialog />
        </div>
        <div className="hidden md:flex justify-center pt-8">
          <CreateTaskDialog />
        </div>
      </div>
    </Layout>
  );
}

function EmptyState() {
  return (
    <div className="bg-secondary/30 rounded-3xl p-12 text-center border-2 border-dashed border-secondary flex flex-col items-center">
      <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center text-primary mb-6 shadow-sm">
        <Coffee size={32} />
      </div>
      <h3 className="text-2xl font-bold mb-2">All Caught Up!</h3>
      <p className="text-muted-foreground max-w-md mx-auto mb-8">
        You've cleared your focus list. Take a breather, or add something new when you're ready.
      </p>
      <CreateTaskDialog />
    </div>
  );
}

import { Task, UpdateTaskRequest } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, Circle, Wand2, Trash2 } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useTasks } from "@/hooks/use-tasks";

interface TaskCardProps {
  task: Task;
  onUpdate: (data: { id: number } & UpdateTaskRequest) => void;
  onDelete: (id: number) => void;
  showBreakdown?: boolean;
}

export function TaskCard({ task, onUpdate, onDelete, showBreakdown = true }: TaskCardProps) {
  const { breakdownTask, isBreakingDown, createTask } = useTasks();
  const { toast } = useToast();
  const [showBreakdownDialog, setShowBreakdownDialog] = useState(false);
  const [breakdownSteps, setBreakdownSteps] = useState<{ title: string; estimatedDuration: number }[] | null>(null);

  const handleStatusToggle = () => {
    onUpdate({
      id: task.id,
      status: task.status === "completed" ? "todo" : "completed",
    });
  };

  const handleBreakdown = async () => {
    try {
      const result = await breakdownTask({
        taskTitle: task.title,
        taskDescription: task.description || "",
      });
      setBreakdownSteps(result.steps);
    } catch (error) {
      toast({
        title: "AI Breakdown Failed",
        description: "Could not generate steps at this time.",
        variant: "destructive",
      });
    }
  };

  const handleApplySteps = () => {
    if (!breakdownSteps) return;
    
    // Create subtasks locally (in reality, backend should handle batch creation or frontend loop)
    breakdownSteps.forEach((step, index) => {
      createTask({
        title: step.title,
        estimatedDuration: step.estimatedDuration,
        parentId: task.id,
        status: "todo",
        priority: task.priority as any,
        position: index,
      });
    });

    toast({
      title: "Steps Applied",
      description: `Added ${breakdownSteps.length} subtasks to "${task.title}"`,
    });
    setShowBreakdownDialog(false);
  };

  const priorityColor = {
    high: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
    low: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
  }[task.priority] || "bg-gray-100 text-gray-700";

  return (
    <div className={`
      group bg-card rounded-2xl p-5 border border-border/60 
      hover:border-primary/50 hover:shadow-lg transition-all duration-300
      ${task.status === "completed" ? "opacity-60 bg-muted/50" : ""}
    `}>
      <div className="flex items-start justify-between gap-4">
        <button 
          onClick={handleStatusToggle}
          className={`mt-1 transition-colors ${task.status === "completed" ? "text-green-500" : "text-muted-foreground hover:text-primary"}`}
        >
          {task.status === "completed" ? <CheckCircle2 size={24} /> : <Circle size={24} />}
        </button>
        
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className={`font-semibold text-lg leading-tight ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>
              {task.title}
            </h3>
            <Badge variant="outline" className={`${priorityColor} border capitalize`}>
              {task.priority}
            </Badge>
          </div>
          
          {task.description && (
            <p className="text-muted-foreground text-sm line-clamp-2">{task.description}</p>
          )}

          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2">
            {task.estimatedDuration && (
              <div className="flex items-center gap-1.5 bg-muted px-2 py-1 rounded-md">
                <Clock size={12} />
                <span>{task.estimatedDuration} min</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => onDelete(task.id)}>
          <Trash2 size={14} className="mr-1" /> Delete
        </Button>

        {showBreakdown && task.status !== "completed" && (
          <Dialog open={showBreakdownDialog} onOpenChange={setShowBreakdownDialog}>
            <DialogTrigger asChild>
              <Button size="sm" variant="secondary" className="gap-2 text-primary">
                <Wand2 size={14} /> Break Down
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>AI Task Breakdown</DialogTitle>
              </DialogHeader>
              
              <div className="py-4 space-y-4">
                <p className="text-muted-foreground">
                  Feeling overwhelmed? Let AI break "{task.title}" into smaller, manageable steps for you.
                </p>
                
                {!breakdownSteps ? (
                  <div className="flex justify-center py-8">
                     <Button onClick={handleBreakdown} disabled={isBreakingDown} className="w-full">
                       {isBreakingDown ? (
                         <>Generating Steps...</> 
                       ) : (
                         <><Wand2 className="mr-2 h-4 w-4" /> Generate Steps</>
                       )}
                     </Button>
                  </div>
                ) : (
                  <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                    {breakdownSteps.map((step, i) => (
                      <div key={i} className="flex items-center justify-between bg-card p-3 rounded border border-border">
                        <span className="font-medium text-sm">{step.title}</span>
                        <span className="text-xs text-muted-foreground">{step.estimatedDuration}m</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <DialogFooter>
                {breakdownSteps && (
                   <Button onClick={handleApplySteps} className="w-full">Apply Steps as Subtasks</Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

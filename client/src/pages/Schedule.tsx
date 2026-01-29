import { Layout } from "@/components/Layout";
import { useSchedules } from "@/hooks/use-schedules";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar as CalendarIcon, Clock } from "lucide-react";

export default function Schedule() {
  const { schedules, isLoading } = useSchedules();

  // Mock schedule generation since it's user-provided data
  // In a real app, we'd visualize this on a timeline
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <Layout>
      <header className="mb-8">
        <h1 className="text-3xl font-display font-bold">Daily Schedule</h1>
        <p className="text-muted-foreground mt-1">{today}</p>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl p-6 border border-border">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Clock size={20} className="text-primary" /> Timeline
            </h2>
            
            <div className="space-y-8 relative pl-8 border-l-2 border-border/50 ml-4">
              {/* This would be dynamically generated from schedules */}
              {[
                { time: "09:00 AM", title: "Deep Work Block", duration: "2h" },
                { time: "11:00 AM", title: "Break & Snack", duration: "15m" },
                { time: "11:15 AM", title: "Email & Admin", duration: "45m" },
                { time: "12:00 PM", title: "Lunch", duration: "1h" },
                { time: "01:00 PM", title: "Meetings", duration: "2h" },
              ].map((item, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[41px] bg-background border-2 border-primary w-5 h-5 rounded-full mt-1" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors">
                    <div>
                      <span className="text-sm font-bold text-primary block mb-1">{item.time}</span>
                      <h3 className="font-semibold text-lg">{item.title}</h3>
                    </div>
                    <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded border border-border self-start sm:self-center">
                      {item.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Card className="p-6 bg-secondary/20 border-secondary sticky top-24">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CalendarIcon size={20} /> My Routines
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Routines help automate your day and reduce decision fatigue.
            </p>
            
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              <div className="space-y-3">
                 {schedules?.length === 0 ? (
                   <div className="text-center py-6 border-2 border-dashed border-border rounded-xl">
                     <p className="text-sm text-muted-foreground">No routines set.</p>
                   </div>
                 ) : (
                   schedules?.map(s => (
                     <div key={s.id} className="p-3 bg-background rounded-lg border border-border text-sm">
                       <div className="font-medium">{s.title}</div>
                       <div className="text-muted-foreground text-xs">{s.startTime}</div>
                     </div>
                   ))
                 )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  );
}

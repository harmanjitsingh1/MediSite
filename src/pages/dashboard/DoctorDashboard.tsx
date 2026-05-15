import React from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { currentUserAtom } from '@/store/authStore';
import { appointmentsAtom, patientsAtom, Appointment, Doctor } from '@/store/mockDb';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, parseISO, startOfDay, isToday } from 'date-fns';
import { Clock, User, CheckCircle2, ChevronRight, Filter, FileText } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';

export function DoctorDashboard() {
  const user = useAtomValue(currentUserAtom) as Doctor;
  const patients = useAtomValue(patientsAtom);
  const [appointments, setAppointments] = useAtom(appointmentsAtom);

  if (!user) return null;

  const todayIso = startOfDay(new Date()).toISOString();
  
  const myAppointments = appointments.filter(a => a.doctorId === user.id);
  const todayAppointments = myAppointments
    .filter(a => a.date === todayIso)
    .sort((a, b) => a.time.localeCompare(b.time));

  const pendingCount = todayAppointments.filter(a => ['Confirmed', 'Pending'].includes(a.status)).length;
  const inProgressApp = todayAppointments.find(a => a.status === 'In Progress');
  const completedCount = todayAppointments.filter(a => a.status === 'Completed').length;

  const getPatientName = (id: string) => patients.find(p => p.id === id)?.name || 'Unknown Patient';

  const updateStatus = (id: string, newStatus: Appointment['status']) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
    toast.success(`Appointment marked as ${newStatus}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Dr. {user.name.split(' ').pop()}</h2>
        <p className="text-muted-foreground">{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-primary text-primary-foreground border-none ring-0 shadow-lg shadow-primary/20 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <CardContent className="p-6 relative z-10">
            <h4 className="text-primary-foreground/80 font-medium mb-2">Total Today</h4>
            <span className="text-4xl font-light">{todayAppointments.length}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h4 className="text-muted-foreground font-medium mb-2">Remaining</h4>
            <span className="text-4xl font-bold text-foreground">{pendingCount}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h4 className="text-muted-foreground font-medium mb-2">Completed</h4>
            <span className="text-4xl font-bold text-foreground">{completedCount}</span>
          </CardContent>
        </Card>
        <Card className="md:col-span-1 border-dashed">
           <CardContent className="p-6 flex flex-col justify-center h-full">
            <Button variant="outline" className="w-full rounded-xl h-12 shadow-sm font-bold border-border bg-white/50 hover:bg-white/80 transition-colors">
               View Schedule
            </Button>
           </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Queue */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-semibold tracking-tight">Today's Queue</h3>
            <Button variant="ghost" size="sm" className="text-muted-foreground"><Filter className="h-4 w-4 mr-2"/> Filter</Button>
          </div>

          <div className="bg-card border border-border/60 rounded-3xl shadow-sm backdrop-blur-lg overflow-hidden">
            <div className="divide-y divide-border/30 p-2 space-y-2">
              {todayAppointments.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground font-medium">No appointments scheduled for today.</div>
              ) : (
                todayAppointments.map((app) => (
                  <div key={app.id} className={`p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-200 border border-transparent hover:bg-white/80 hover:border-white/40 ${app.status === 'In Progress' ? 'bg-primary/10 border-primary/20' : 'bg-white/40'}`}>
                    <div className="flex items-center gap-4">
                      <div className="w-[80px] shrink-0 text-center">
                        <div className="font-bold text-foreground">{app.time}</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold mt-1">{app.isWalkIn ? 'Walk-in' : 'Scheduled'}</div>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center font-bold text-slate-500 overflow-hidden shrink-0 border border-white/50 shadow-sm">
                        <div className="h-full w-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {getPatientName(app.patientId).split(' ').map(n=>n[0]).join('')}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-bold text-base text-foreground">{getPatientName(app.patientId)}</h4>
                        <p className="text-xs text-muted-foreground max-w-xs truncate">{app.reason}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <Badge variant="outline" className={
                        app.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 border-none font-bold px-3 py-1 text-[10px] uppercase tracking-wider' :
                        app.status === 'In Progress' ? 'bg-primary/20 text-primary border-none font-bold px-3 py-1 text-[10px] uppercase tracking-wider' :
                        'bg-slate-100/50 text-slate-600 border-none font-bold px-3 py-1 text-[10px] uppercase tracking-wider'
                      }>
                        {app.status}
                      </Badge>
                      
                      {app.status === 'Pending' || app.status === 'Confirmed' ? (
                        <Button size="sm" className="rounded-xl bg-primary hover:bg-primary/90 font-bold shadow-md shadow-primary/20" onClick={() => updateStatus(app.id, 'In Progress')}>Start</Button>
                      ) : app.status === 'In Progress' ? (
                        <Button size="sm" className="rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold shadow-md shadow-emerald-600/20" onClick={() => updateStatus(app.id, 'Completed')}>Complete</Button>
                      ) : (
                        <Button size="sm" variant="ghost" className="rounded-xl font-bold hover:bg-white/60">Review</Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Current / Next Patient */}
        <div>
          <h3 className="text-xl font-semibold tracking-tight mb-4">Patient Focus</h3>
          {inProgressApp ? (
            <section className="w-full bg-slate-900 rounded-3xl p-8 text-white relative flex flex-col shadow-2xl overflow-hidden min-h-[500px]">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-[60px]"></div>
              
              <div className="mb-8 flex items-center gap-4 relative z-10">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary shrink-0 bg-primary/20 flex items-center justify-center font-bold text-2xl">
                  {getPatientName(inProgressApp.patientId)[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{getPatientName(inProgressApp.patientId)}</h3>
                  <p className="text-primary-foreground/70 text-sm mt-1">Male, 34Y • Blood: O+</p>
                </div>
              </div>

              <div className="space-y-6 flex-1 relative z-10">
                <div>
                  <p className="text-slate-400 text-xs uppercase font-bold tracking-widest mb-3">Reason for Visit</p>
                  <p className="text-sm italic text-slate-200">"{inProgressApp.reason}"</p>
                </div>
                
                {inProgressApp.symptoms && (
                  <div>
                    <p className="text-slate-400 text-xs uppercase font-bold tracking-widest mb-3">Symptoms</p>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <p className="text-sm font-medium leading-relaxed">{inProgressApp.symptoms}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 space-y-3 relative z-10">
                <Button className="w-full bg-primary hover:bg-primary/90 py-6 rounded-2xl font-bold tracking-wide shadow-lg shadow-primary/20 transition-all border-none">
                  <FileText className="mr-2 h-5 w-5" /> Add Consultation Notes
                </Button>
                <Button variant="outline" className="w-full bg-white/5 hover:bg-white/10 text-white border-white/20 py-6 rounded-2xl font-bold transition-all">
                  <Clock className="mr-2 h-5 w-5 text-primary" /> View Patient History
                </Button>
              </div>
            </section>
          ) : (
             <Card className="shadow-sm dashed border-dashed bg-card/40 min-h-[500px]">
              <CardContent className="h-full p-10 flex flex-col items-center justify-center text-center text-muted-foreground">
                <User className="h-16 w-16 mb-4 opacity-20 text-slate-500" />
                <h3 className="text-xl font-bold mb-2">No active consultation</h3>
                <p className="text-sm max-w-[250px]">Start an appointment from the queue to view details here.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

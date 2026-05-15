import React, { useState } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { appointmentsAtom, patientsAtom, doctorsAtom, departmentsAtom, Appointment } from '@/store/mockDb';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { format, startOfDay } from 'date-fns';
import { Search, UserPlus, CheckCircle, Clock } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from 'sonner';

export function ReceptionistDashboard() {
  const [appointments, setAppointments] = useAtom(appointmentsAtom);
  const patients = useAtomValue(patientsAtom);
  const doctors = useAtomValue(doctorsAtom);
  const departments = useAtomValue(departmentsAtom);
  const [searchQuery, setSearchQuery] = useState('');

  const todayIso = startOfDay(new Date()).toISOString();
  const todayAppointments = appointments
    .filter(a => a.date === todayIso)
    .sort((a, b) => a.time.localeCompare(b.time));

  const filteredAppointments = todayAppointments.filter(app => {
    const patient = patients.find(p => p.id === app.patientId);
    return patient?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           app.id.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getPatientName = (id: string) => patients.find(p => p.id === id)?.name || 'Unknown Patient';
  const getDoctorName = (id: string) => doctors.find(d => d.id === id)?.name || 'Unknown Doctor';

  const markCheckIn = (id: string) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Confirmed' } : a));
    toast.success('Patient checked in successfully');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1">Front Desk</h2>
          <p className="text-muted-foreground">{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl shadow-sm bg-card">
            <Clock className="mr-2 h-4 w-4" /> Wait Times
          </Button>
          <Button className="rounded-xl shadow-lg shadow-primary/20">
            <UserPlus className="mr-2 h-4 w-4" /> New Walk-in
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border/50 subtle-shadow rounded-[24px]">
          <CardContent className="p-6 flex flex-col justify-center">
            <div className="text-sm font-medium text-muted-foreground mb-1">Total Expected</div>
            <div className="text-4xl font-light">{todayAppointments.length}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50 subtle-shadow rounded-[24px]">
          <CardContent className="p-6 flex flex-col justify-center">
            <div className="text-sm font-medium text-muted-foreground mb-1">Checked In</div>
            <div className="text-4xl font-light">{todayAppointments.filter(a => ['Confirmed', 'In Progress', 'Completed'].includes(a.status)).length}</div>
          </CardContent>
        </Card>
        <Card className="border-border/50 subtle-shadow rounded-[24px]">
          <CardContent className="p-6 flex flex-col justify-center">
            <div className="text-sm font-medium text-muted-foreground mb-1">Waiting Room</div>
            <div className="text-4xl font-light">{todayAppointments.filter(a => a.status === 'Confirmed').length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h3 className="text-xl font-semibold tracking-tight">Daily Queue Management</h3>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search patients..." 
              className="pl-9 rounded-xl bg-card border-border/50 shadow-sm"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-card border border-border/60 rounded-3xl subtle-shadow overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-border/50 bg-muted/20 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:grid">
            <div className="col-span-2">Time</div>
            <div className="col-span-3">Patient</div>
            <div className="col-span-3">Doctor</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>
          
          <div className="divide-y divide-border/50">
            {filteredAppointments.length === 0 ? (
               <div className="p-8 text-center text-muted-foreground">No appointments found.</div>
            ) : (
              filteredAppointments.map(app => (
                <div key={app.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center hover:bg-muted/20 transition-colors">
                  <div className="col-span-2 font-medium">{app.time}</div>
                  <div className="col-span-3 flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                       <AvatarFallback className="text-xs">{getPatientName(app.patientId).charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{getPatientName(app.patientId)}</span>
                    {app.isWalkIn && <Badge variant="outline" className="text-[10px] h-5 px-1.5 ml-1">Walk-in</Badge>}
                  </div>
                  <div className="col-span-3 text-muted-foreground text-sm">
                    {getDoctorName(app.doctorId)}
                  </div>
                  <div className="col-span-2">
                    <Badge variant="outline" className={
                      app.status === 'Completed' ? 'bg-green-100 text-green-700 border-green-200' :
                      app.status === 'In Progress' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                      'bg-slate-100 text-slate-700 border-slate-200'
                    }>
                      {app.status}
                    </Badge>
                  </div>
                  <div className="col-span-2 flex justify-end gap-2">
                    {app.status === 'Pending' ? (
                      <Button size="sm" className="rounded-lg bg-emerald-600 hover:bg-emerald-700 h-8" onClick={() => markCheckIn(app.id)}>
                        <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Check-in
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="rounded-lg h-8">Details</Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

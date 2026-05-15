import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAtomValue, useAtom } from 'jotai';
import { currentUserAtom } from '@/store/authStore';
import { appointmentsAtom, doctorsAtom, departmentsAtom, Patient, Appointment } from '@/store/mockDb';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, User, Clock, FileText, Receipt, ArrowRight, Activity, CalendarDays, Plus } from 'lucide-react';
import { format, parseISO, isAfter, startOfDay } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export function PatientDashboard() {
  const user = useAtomValue(currentUserAtom) as Patient;
  const [appointments, setAppointments] = useAtom(appointmentsAtom);
  const doctors = useAtomValue(doctorsAtom);
  const departments = useAtomValue(departmentsAtom);

  const [bookingDept, setBookingDept] = useState<string>('');
  const [bookingDoc, setBookingDoc] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>('');
  const [bookingTime, setBookingTime] = useState<string>('');
  const [bookingReason, setBookingReason] = useState<string>('');
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  if (!user) return null;

  const myAppointments = appointments.filter(a => a.patientId === user.id);
  const today = startOfDay(new Date());

  const upcomingAppointments = myAppointments
    .filter(a => isAfter(parseISO(a.date), today) || a.date === today.toISOString())
    .filter(a => a.status === 'Confirmed' || a.status === 'Pending')
    .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());

  const nextAppointment = upcomingAppointments[0];

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoc || !bookingDate || !bookingTime || !bookingReason) {
      toast.error('Please fill all fields');
      return;
    }

    const newApp: Appointment = {
      id: `app-new-${Date.now()}`,
      patientId: user.id,
      doctorId: bookingDoc,
      date: parseISO(bookingDate).toISOString(),
      time: bookingTime,
      status: 'Pending',
      reason: bookingReason,
      createdAt: new Date().toISOString()
    };

    setAppointments([...appointments, newApp]);
    toast.success('Appointment requested successfully');
    setIsBookingOpen(false);
    
    // reset form
    setBookingDept(''); setBookingDoc(''); setBookingDate(''); setBookingTime(''); setBookingReason('');
  };

  const getDoctorName = (id: string) => doctors.find(d => d.id === id)?.name || 'Unknown Doctor';
  const getDoctorSpecialty = (id: string) => doctors.find(d => d.id === id)?.specialty || 'Unknown Specialty';

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1 text-slate-900">Good afternoon, {user.name.split(' ')[0]}</h2>
          <p className="text-slate-500">Here is your health overview for today.</p>
        </div>
        <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
          <DialogTrigger render={<Button className="rounded-full px-6 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 font-bold tracking-wide" />}>
            <Plus className="mr-2 h-4 w-4" /> Book Appointment
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-3xl bg-white/90 backdrop-blur-xl border-white/40 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">Book an Appointment</DialogTitle>
              <DialogDescription>
                Schedule a consultation with one of our specialists.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleBookAppointment} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={bookingDept} onValueChange={(val) => { setBookingDept(val); setBookingDoc(''); }}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select specialty" /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {departments.map(d => <SelectItem key={d.id} value={d.id} className="rounded-lg">{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Doctor</Label>
                <Select value={bookingDoc} onValueChange={setBookingDoc} disabled={!bookingDept}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select doctor" /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {doctors.filter(d => d.departmentId === bookingDept).map(d => (
                      <SelectItem key={d.id} value={d.id} className="rounded-lg">{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} min={format(new Date(), 'yyyy-MM-dd')} className="rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Select value={bookingTime} onValueChange={setBookingTime} disabled={!bookingDoc || !bookingDate}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Time" /></SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {doctors.find(d => d.id === bookingDoc)?.availableSlotBase.map(t => (
                        <SelectItem key={t} value={t} className="rounded-lg">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Reason for Visit</Label>
                <Input value={bookingReason} onChange={e => setBookingReason(e.target.value)} placeholder="e.g. Annual physical, toothache" className="rounded-xl" />
              </div>
              <div className="pt-4 flex justify-end">
                <Button type="submit" className="w-full rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-md">Confirm Booking</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Next Appointment Card */}
        <Card className="md:col-span-2 relative overflow-hidden bg-white/40 ring-1 ring-white/60 shadow-sm backdrop-blur-lg">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none"><CalendarDays className="h-48 w-48 text-foreground" /></div>
          <div className="p-8">
            <h4 className="text-slate-500 font-bold uppercase tracking-widest text-xs flex items-center gap-2 mb-6">
               <Calendar className="h-4 w-4" /> Next Appointment
            </h4>
            
            {nextAppointment ? (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-8 relative z-10">
                <div className="h-28 w-28 rounded-3xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center shrink-0 shadow-inner">
                  <div className="text-xs font-bold text-primary uppercase tracking-widest">{format(parseISO(nextAppointment.date), 'MMM')}</div>
                  <div className="text-5xl font-light text-slate-900 mt-1">{format(parseISO(nextAppointment.date), 'dd')}</div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-1">{getDoctorName(nextAppointment.doctorId)}</h3>
                  <p className="text-slate-500 mb-4">{getDoctorSpecialty(nextAppointment.doctorId)}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-4 py-2 rounded-xl bg-white/80 border border-white font-medium shadow-sm text-sm">
                      {nextAppointment.time}
                    </span>
                    <span className="px-4 py-2 rounded-xl bg-white/80 border border-white font-medium shadow-sm text-sm truncate max-w-[200px]">
                      {nextAppointment.reason}
                    </span>
                    <Badge variant={nextAppointment.status === 'Confirmed' ? 'default' : 'outline'} className="rounded-xl px-4 py-2 uppercase tracking-wider text-[10px] font-bold border-none shadow-sm">
                      {nextAppointment.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                <p>No upcoming appointments.</p>
                <Button variant="link" className="text-primary mt-2 font-bold" onClick={() => setIsBookingOpen(true)}>Book one now</Button>
              </div>
            )}
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="space-y-6 flex flex-col h-full">
          <Card className="flex-1 flex flex-col justify-center bg-white/40 ring-1 ring-white/60 shadow-sm backdrop-blur-lg group hover:bg-white/60 transition-all cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shadow-sm group-hover:scale-105 transition-transform">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Lab Reports</p>
                <div className="text-2xl font-bold text-slate-900 mt-1">4 <span className="text-sm font-normal text-slate-500 ml-1">available</span></div>
              </div>
            </CardContent>
          </Card>
          <Card className="flex-1 flex flex-col justify-center bg-white/40 ring-1 ring-white/60 shadow-sm backdrop-blur-lg group hover:bg-white/60 transition-all cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-105 transition-transform">
                <Receipt className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Bills</p>
                <div className="text-2xl font-bold text-slate-900 mt-1">$0 <span className="text-sm font-normal text-slate-500 ml-1">all clear!</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Appointment History List */}
      <h3 className="text-xl font-bold text-slate-900 mt-8 mb-4">Recent Visits</h3>
      <div className="space-y-4">
        {myAppointments.filter(a => a.status === 'Completed').length > 0 ? (
          myAppointments.filter(a => a.status === 'Completed').map(app => (
            <div key={app.id} className="bg-white/60 border border-white/40 rounded-3xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm hover:bg-white/80 transition-colors">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full border-2 border-white bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-slate-500 font-bold shadow-sm">
                  {getDoctorName(app.doctorId).charAt(4)}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-lg">{getDoctorName(app.doctorId)}</h4>
                  <p className="text-sm text-slate-500 font-medium">{format(parseISO(app.date), 'MMMM d, yyyy')} • {app.reason}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button variant="outline" size="sm" className="w-full sm:w-auto rounded-xl bg-white/50 hover:bg-white border-white/60 font-bold shadow-sm">View Summary</Button>
                <Link to="/dashboard/prescriptions" className="w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="w-full rounded-xl text-primary border-primary hover:bg-primary hover:text-white font-bold bg-primary/5 shadow-sm">Prescription</Button>
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-slate-500 bg-white/40 border border-white/60 rounded-3xl">No recent visits found.</div>
        )}
      </div>
    </div>
  );
}

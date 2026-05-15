import React from 'react';
import { useAtomValue } from 'jotai';
import { appointmentsAtom, doctorsAtom, patientsAtom, departmentsAtom } from '@/store/mockDb';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Stethoscope, Building2, Calendar as CalendarIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { startOfDay, subDays, isAfter } from 'date-fns';

export function AdminDashboard() {
  const appointments = useAtomValue(appointmentsAtom);
  const doctors = useAtomValue(doctorsAtom);
  const patients = useAtomValue(patientsAtom);
  const departments = useAtomValue(departmentsAtom);

  const todayIso = startOfDay(new Date()).toISOString();
  // Mock Revenue calculation = $150 per completed appointment
  const totalRevenue = appointments.filter(a => a.status === 'Completed').length * 150;
  
  const stats = [
    { title: 'Total Patients', value: patients.length.toString(), icon: Users, trend: '+12%', isPositive: true },
    { title: 'Active Doctors', value: doctors.length.toString(), icon: Stethoscope, trend: '+2', isPositive: true },
    { title: 'Departments', value: departments.length.toString(), icon: Building2, trend: '0', isPositive: true },
    { title: 'Today Appointments', value: appointments.filter(a => a.date === todayIso).length.toString(), icon: CalendarIcon, trend: '-5%', isPositive: false },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-1">Clinic Analytics</h2>
          <p className="text-muted-foreground">System overview and performance metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-xl shadow-sm bg-card">Export Report</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="border-border/50 subtle-shadow rounded-[24px]">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className={`text-xs font-semibold flex items-center px-2 py-1 rounded-full ${stat.isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {stat.isPositive ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                    {stat.trend}
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-light text-foreground">{stat.value}</div>
                  <p className="text-sm font-medium text-muted-foreground mt-1">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue & Chart Mock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2 border-border/50 subtle-shadow rounded-[24px]">
          <CardHeader>
            <CardTitle className="text-lg">Patient Flow (Mock Data)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {/* We are told not to use heavy chart libs if not needed, we will do a stylized mock using divs for the SaaS feel */}
            <div className="w-full h-full flex items-end justify-between gap-2 px-4 pb-4 border-b border-l border-border/50 pt-8">
              {[40, 60, 30, 80, 50, 90, 70].map((h, i) => (
                <div key={i} className="w-full bg-primary/20 rounded-t-sm relative group transition-all duration-300 hover:bg-primary/40 cursor-pointer" style={{ height: `${h}%` }}>
                   {/* Tooltip on hover */}
                   <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-card border border-border shadow-md text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {h * 2} visits
                   </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 subtle-shadow rounded-[24px]">
          <CardHeader>
            <CardTitle className="text-lg">Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-8">
              <div className="text-sm text-muted-foreground mb-1">Total Earned (MTD)</div>
              <div className="text-4xl font-light text-foreground">${totalRevenue.toLocaleString()}</div>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-muted-foreground">Consultations</span>
                  <span className="font-semibold">70%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[70%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-muted-foreground">Operations</span>
                  <span className="font-semibold">20%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[20%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-muted-foreground">Other Services</span>
                  <span className="font-semibold">10%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-slate-400 w-[10%]" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

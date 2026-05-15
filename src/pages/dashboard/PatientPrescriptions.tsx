import React, { useRef } from 'react';
import { useAtomValue } from 'jotai';
import { prescriptionsAtom, doctorsAtom, patientsAtom } from '@/store/mockDb';
import { currentUserAtom } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Printer, Download, Pill, Stethoscope, HeartPulse } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';

export function PatientPrescriptions() {
  const user = useAtomValue(currentUserAtom);
  const patientList = useAtomValue(patientsAtom);
  const patient = patientList.find(p => p.id === user?.id);
  const allPrescriptions = useAtomValue(prescriptionsAtom);
  const doctors = useAtomValue(doctorsAtom);

  const printRef = useRef<HTMLDivElement>(null);

  if (!patient) return null;

  const myPrescriptions = allPrescriptions.filter(p => p.patientId === patient.id);

  const handlePrint = () => {
    window.print();
  };

  const getDoctor = (id: string) => doctors.find(d => d.id === id);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight mb-1">Prescriptions</h2>
        <p className="text-muted-foreground">View and download your digital prescriptions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 print:block">
        <div className="md:col-span-4 space-y-4 print:hidden">
          <h3 className="font-semibold text-lg">History</h3>
          {myPrescriptions.length === 0 ? (
            <p className="text-muted-foreground">No prescriptions available.</p>
          ) : (
            myPrescriptions.map(p => {
              const doc = getDoctor(p.doctorId);
              return (
                <Card key={p.id} className="cursor-pointer hover:border-primary/50 transition-colors border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="text-xs font-semibold text-primary mb-1">{format(parseISO(p.date), 'MMM dd, yyyy')}</div>
                    <div className="font-medium text-foreground">{doc?.name}</div>
                    <div className="text-sm text-muted-foreground truncate">{p.diagnosis}</div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        <div className="md:col-span-8 print:w-full">
          {myPrescriptions.length > 0 ? (
            <div className="bg-card w-full ring-1 ring-white/60 shadow-sm backdrop-blur-lg rounded-3xl overflow-hidden">
              {/* Toolbar */}
              <div className="flex items-center justify-end gap-2 p-4 bg-muted/20 border-b border-border/50 print:hidden">
                <Button variant="outline" size="sm" onClick={handlePrint} className="bg-white/50 border-white/60 hover:bg-white font-bold">
                  <Printer className="mr-2 h-4 w-4" /> Print
                </Button>
                <Button size="sm" className="font-bold shadow-md shadow-primary/20 bg-primary hover:bg-primary/90 rounded-xl">
                  <Download className="mr-2 h-4 w-4" /> Download PDF
                </Button>
              </div>

              {/* PDF / Print content Area */}
              <div className="p-8 sm:p-12 print:p-0" ref={printRef}>
                 <div className="flex items-center justify-between border-b-2 border-primary pb-8 mb-8">
                   <div className="flex items-center gap-3 text-primary">
                      <HeartPulse className="h-10 w-10" />
                      <div>
                        <h1 className="text-2xl font-bold tracking-tight">MediSite</h1>
                        <p className="text-sm font-medium">Exceptional Care Center</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <h2 className="text-lg font-semibold">{getDoctor(myPrescriptions[0].doctorId)?.name}</h2>
                      <p className="text-sm text-muted-foreground">{getDoctor(myPrescriptions[0].doctorId)?.specialty}</p>
                      <p className="text-sm text-muted-foreground">{getDoctor(myPrescriptions[0].doctorId)?.phone}</p>
                   </div>
                 </div>

                 <div className="flex justify-between mb-10 text-sm">
                   <div>
                     <p className="text-muted-foreground mb-1 uppercase tracking-wider text-xs font-semibold">Patient</p>
                     <p className="font-semibold text-lg">{patient.name}</p>
                     <p className="text-muted-foreground mt-1">Age: 36 • Gender: Male</p>
                   </div>
                   <div className="text-right">
                     <p className="text-muted-foreground mb-1 uppercase tracking-wider text-xs font-semibold">Date</p>
                     <p className="font-medium">{format(parseISO(myPrescriptions[0].date), 'MMMM dd, yyyy')}</p>
                     <p className="text-muted-foreground mt-1 text-xs">Rx: #{myPrescriptions[0].id}</p>
                   </div>
                 </div>

                 <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10 mb-8">
                   <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Diagnosis</h3>
                   <p className="font-medium text-foreground">{myPrescriptions[0].diagnosis}</p>
                 </div>

                 <div className="mb-12">
                   <div className="flex items-center gap-2 mb-6 text-foreground font-serif text-3xl font-bold italic">
                     <span className="text-primary mr-1">℞</span> Medicines
                   </div>
                   
                   <div className="space-y-6">
                     {myPrescriptions[0].items.map((item, idx) => (
                       <div key={idx} className="flex gap-4">
                         <div className="h-8 w-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-semibold text-sm shrink-0">
                           {idx + 1}
                         </div>
                         <div className="border-b border-border/50 pb-4 w-full">
                           <div className="flex justify-between items-start mb-1">
                             <h4 className="font-bold text-lg">{item.medicine} <span className="text-sm font-normal text-muted-foreground ml-2">{item.dosage}</span></h4>
                             <Badge variant="outline">{item.duration}</Badge>
                           </div>
                           <p className="text-primary font-medium text-sm flex items-center gap-2">
                             <Pill className="h-4 w-4" /> {item.frequency}
                           </p>
                         </div>
                       </div>
                     ))}
                   </div>
                 </div>

                 <div className="pt-8 border-t border-border/50">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Doctor's Instructions</h3>
                    <p className="text-foreground leading-relaxed">{myPrescriptions[0].instructions}</p>
                 </div>

                 <div className="mt-20 flex justify-end">
                    <div className="text-center">
                      <div className="w-48 border-b-2 border-foreground/30 mb-2"></div>
                      <p className="text-sm text-muted-foreground">Doctor's Signature</p>
                    </div>
                 </div>
              </div>
            </div>
          ) : (
            <Card className="shadow-sm border-dashed bg-card/40 min-h-[500px] flex flex-col items-center justify-center text-center">
              <CardContent className="flex flex-col items-center justify-center text-center">
                <Stethoscope className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">No Prescription Selected</h3>
                <p className="text-slate-500">Select a prescription from the history to view it here.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

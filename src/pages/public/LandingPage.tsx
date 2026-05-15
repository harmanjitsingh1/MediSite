import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, ShieldCheck, HeartPulse, Stethoscope, Video, ChevronRight, CheckCircle2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/20">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 glass-panel border-b border-border/40">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between xl:max-w-7xl">
          <Link to="/" className="flex items-center gap-2 font-semibold text-primary text-xl">
            <Stethoscope className="h-6 w-6" />
            <span>MediSite</span>
          </Link>
          <nav className="hidden md:flex gap-8 text-sm font-medium text-muted-foreground">
            <a href="#services" className="hover:text-primary transition-colors">Specialties</a>
            <a href="#doctors" className="hover:text-primary transition-colors">Our Doctors</a>
            <a href="#reviews" className="hover:text-primary transition-colors">Reviews</a>
            <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" className="hidden sm:inline-flex text-muted-foreground hover:text-foreground">
                Sign In
              </Button>
            </Link>
            <Link to="/login">
              <Button className="rounded-full px-6 shadow-lg shadow-primary/20">
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-24 md:pt-32 pb-16">
        {/* Split Layout Hero - Recipe 11 vibe */}
        <section className="container mx-auto px-6 xl:max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center min-h-[70vh]">
            <motion.div 
              initial="hidden" 
              animate="visible" 
              variants={staggerContainer}
              className="max-w-2xl"
            >
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
                <Activity className="h-4 w-4" />
                <span>Modern Healthcare, Simplified</span>
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
                Exceptional care, <br />
                <span className="text-primary italic font-serif font-light">designed for you.</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
                Connect with top specialists, manage your health records seamlessly, and experience a new standard of medical excellence.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
                <Link to="/login">
                  <Button size="lg" className="rounded-full w-full sm:w-auto px-8 h-12 text-base shadow-xl shadow-primary/20">
                    Book a Consultation <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground px-4">
                  <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" /> Verified Doctors</span>
                  <span className="flex items-center gap-1.5"><HeartPulse className="h-4 w-4 text-primary" /> 24/7 Support</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero Visual / Mock UI */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="relative lg:h-[600px] flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/50 to-primary/5 rounded-[40px] -z-10 transform rotate-2 scale-105" />
              
              {/* Floating App Card */}
              <div className="bg-card w-full max-w-md rounded-3xl subtle-shadow border border-border/50 p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Stethoscope className="h-32 w-32" /></div>
                
                <h3 className="font-semibold text-lg mb-6 flex items-center justify-between">
                  Upcoming Appointment
                  <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">Confirmed</span>
                </h3>
                
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-secondary overflow-hidden shrink-0">
                    <img src="https://i.pravatar.cc/150?u=doc1" alt="Doctor" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-medium text-card-foreground">Dr. Robert Smith</h4>
                    <p className="text-sm text-muted-foreground mb-1">Cardiologist</p>
                    <div className="flex items-center gap-2 text-xs font-medium text-primary bg-primary/5 inline-flex px-2 py-1 rounded-md">
                      <Calendar className="h-3 w-3" />
                      Today, 10:00 AM
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-2/3" />
                  </div>
                  <p className="text-xs text-muted-foreground text-center">Please arrive 15 minutes early to complete check-in.</p>
                </div>

                <Button className="w-full rounded-xl" variant="outline">
                  <Video className="mr-2 h-4 w-4" /> Join Telehealth
                </Button>
              </div>

              {/* Floating badges */}
              <div className="absolute top-12 -left-6 bg-card px-4 py-3 rounded-2xl subtle-shadow shadow-xl flex items-center gap-3 border border-border/50 animate-bounce transition-all [animation-duration:3s]">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Over 10k+</p>
                  <p className="text-sm font-semibold text-foreground">Happy Patients</p>
                </div>
              </div>

            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}

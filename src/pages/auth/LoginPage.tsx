import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAtom } from 'jotai';
import { loginAsAtom, currentUserAtom } from '@/store/authStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Stethoscope, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function LoginPage() {
  const navigate = useNavigate();
  const [user] = useAtom(currentUserAtom);
  const [, loginAs] = useAtom(loginAsAtom);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // If already logged in via context, redirect
  React.useEffect(() => {
    if (user) {
      if (user.role === 'patient') navigate('/dashboard');
      else if (user.role === 'doctor') navigate('/doctor');
      else if (user.role === 'receptionist') navigate('/reception');
      else if (user.role === 'admin') navigate('/admin');
    }
  }, [user, navigate]);

  const handleDemoLogin = async (role: 'patient' | 'doctor' | 'receptionist' | 'admin') => {
    setIsLoading(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    loginAs(role);
    toast.success(`Logged in as Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      toast.error('Supabase is not configured. Falling back to Demo mode or please configure variables.');
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        // Sign Up
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;
        
        if (data.user) {
          // Add to users and profiles tables (assuming public schema rules allow this or use edge functions)
          // Since signup might just create auth user, we also insert into users table manually if needed, 
          // or rely on a Supabase generic trigger. To be safe, we insert into public.users.
          const { error: userError } = await supabase.from('users').insert({
            id: data.user.id,
            email: email,
            role: role
          });
          
          if (userError && userError.code !== '23505') {
            console.error('Error inserting user:', userError);
          }

          const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            first_name: firstName || 'New',
            last_name: lastName || 'User'
          });

          if (profileError && profileError.code !== '23505') {
            console.error('Error inserting profile:', profileError);
          }

          toast.success('Registration successful! Please sign in.');
          setIsSignUp(false);
        }
      } else {
        // Sign In
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        // Fetch user role
        if (data.user) {
          const { data: userData } = await supabase
            .from('users')
            .select('role')
            .eq('id', data.user.id)
            .single();
            
          let userRole = userData?.role || 'patient';
          
          toast.success('Logged in successfully');
          loginAs(userRole as any); // Update local store state for now until fully synchronized
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            <Stethoscope className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome to MediSite</h1>
          <p className="text-sm text-muted-foreground mt-1 text-center">
            {isSignUp ? 'Create your account to get started.' : 'Log in to manage your appointments and health records.'}
          </p>
        </div>

        <Card className="border-border/50 shadow-lg backdrop-blur-md bg-white/70 rounded-3xl overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle>{isSignUp ? 'Create Account' : 'Sign In'}</CardTitle>
            <CardDescription>{isSignUp ? 'Enter your details below' : 'Enter your credentials to access your account'}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} required disabled={isLoading} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" value={lastName} onChange={e => setLastName(e.target.value)} required disabled={isLoading} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">I am a...</Label>
                    <Select value={role} onValueChange={setRole} disabled={isLoading}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="patient">Patient</SelectItem>
                        <SelectItem value="doctor">Doctor</SelectItem>
                        <SelectItem value="receptionist">Receptionist</SelectItem>
                        <SelectItem value="admin">Administrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="name@example.com" disabled={isLoading} value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                {!isSignUp && (
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <a href="#" className="text-xs text-primary hover:underline font-medium">Forgot password?</a>
                  </div>
                )}
                {isSignUp && <Label htmlFor="password">Password</Label>}
                <Input id="password" type="password" disabled={isLoading} value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full rounded-xl" disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? 'Sign Up' : 'Sign In')}
              </Button>
            </form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-transparent px-2 text-muted-foreground">Demo Accounts (Fallback)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <Button variant="outline" className="w-full rounded-xl text-xs font-semibold py-6 border-dashed hover:border-primary hover:bg-primary/5 bg-white/50" onClick={() => handleDemoLogin('patient')} disabled={isLoading}>
                  Patient Demo
                </Button>
                <Button variant="outline" className="w-full rounded-xl text-xs font-semibold py-6 border-dashed hover:border-primary hover:bg-primary/5 bg-white/50" onClick={() => handleDemoLogin('doctor')} disabled={isLoading}>
                  Doctor Demo
                </Button>
                <Button variant="outline" className="w-full rounded-xl text-xs font-semibold py-6 border-dashed hover:border-primary hover:bg-primary/5 bg-white/50" onClick={() => handleDemoLogin('receptionist')} disabled={isLoading}>
                  Front Desk Demo
                </Button>
                <Button variant="outline" className="w-full rounded-xl text-xs font-semibold py-6 border-dashed hover:border-primary hover:bg-primary/5 bg-white/50" onClick={() => handleDemoLogin('admin')} disabled={isLoading}>
                  Admin Demo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <p className="text-center text-sm text-muted-foreground mt-6 cursor-pointer">
          {isSignUp ? (
            <>Already have an account? <span onClick={() => setIsSignUp(false)} className="text-primary hover:underline font-medium">Sign in here</span></>
          ) : (
            <>Don't have an account? <span onClick={() => setIsSignUp(true)} className="text-primary hover:underline font-medium">Sign up here</span></>
          )}
        </p>
      </div>
    </div>
  );
}


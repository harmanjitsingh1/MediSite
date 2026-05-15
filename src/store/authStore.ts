import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { User, allUsersAtom, MOCK_USERS, MOCK_PATIENTS, MOCK_DOCTORS } from './mockDb';

export const currentUserAtom = atomWithStorage<User | null>('medisite_user', null);

export const authInitializedAtom = atom(false);

// Helper to quickly log in for testing
export const loginAsAtom = atom(
  null,
  (get, set, role: 'patient' | 'doctor' | 'receptionist' | 'admin') => {
    let user: User | undefined;
    if (role === 'patient') user = MOCK_PATIENTS[0];
    else if (role === 'doctor') user = MOCK_DOCTORS[0];
    else if (role === 'receptionist') user = MOCK_USERS.find(u => u.role === 'receptionist');
    else if (role === 'admin') user = MOCK_USERS.find(u => u.role === 'admin');
    
    if (user) set(currentUserAtom, user);
  }
);

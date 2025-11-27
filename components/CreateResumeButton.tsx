'use client';

import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRouter } from 'next/navigation';
import { Plus, Zap } from 'lucide-react';
import { useState } from 'react';

export function CreateResumeButton({ variant = 'primary' }: { variant?: 'primary' | 'secondary' }) {
  const [isCreating, setIsCreating] = useState(false);
  const createResume = useMutation(api.resumes.createResume);
  const router = useRouter();

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      const resumeId = await createResume({
        title: 'Untitled Resume',
        personalInfo: {
          fullName: '',
          email: '',
          phone: '',
          location: '',
          linkedin: '',
          website: '',
        },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        summary: '',
      });
      router.push(`/dashboard/resume/${resumeId}`);
    } finally {
      setIsCreating(false);
    }
  };

  if (variant === 'secondary') {
    return (
      <button
        onClick={handleCreate}
        disabled={isCreating}
        className="btn btn-secondary"
      >
        <Plus className="w-5 h-5" />
        <span>{isCreating ? 'Creating...' : 'New Resume'}</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleCreate}
      disabled={isCreating}
      className="btn btn-primary bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
    >
      <Zap className="w-5 h-5" />
      <span>{isCreating ? 'Creating...' : 'Create New Resume'}</span>
    </button>
  );
}
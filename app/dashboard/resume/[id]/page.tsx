'use client';

import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Download, Eye, Zap, CheckCircle, AlertCircle } from 'lucide-react';
import { ResumeEditor } from '@/components/ResumeEditor';
import { ResumePreview } from '@/components/ResumePreview';
import { AISuggestions } from '@/components/AISuggestions';

export default function ResumePage() {
  const params = useParams();
  const router = useRouter();
  const resumeId = params.id as Id<'resumes'>;

  const resume = useQuery(api.resumes.getResume, { resumeId });
  const updateResume = useMutation(api.resumes.updateResume);
  const atsScore = useQuery(api.ats.getScore, { resumeId });
  const generateSuggestions = useAction(api.ai.generateResumeSuggestions);

  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);

  // Initialize form when resume loads
  const [resumeData, setResumeData] = useState(resume || {
    title: '',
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

  useEffect(() => {
    if (resume) {
      setResumeData(resume);
    }
  }, [resume]);

  // Auto-save functionality
  useEffect(() => {
    if (!autoSaveEnabled || !resume) return;

    const timeoutId = setTimeout(() => {
      handleSave(false);
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [resumeData, autoSaveEnabled]);

  if (resume === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (resume === null) {
    router.push('/dashboard');
    return null;
  }

  const handleSave = async (showFeedback = true) => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      await updateResume({
        resumeId,
        ...resumeData,
      });
      setLastSaved(new Date());
      if (showFeedback) {
        // Show saved notification
      }
    } catch (error) {
      console.error('Failed to save resume:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    // Implement PDF export
    console.log('Exporting PDF...');
  };

  const handlePreview = () => {
    router.push(`/dashboard/resume/${resumeId}/preview`);
  };

  const getAtsScoreColor = (score: number) => {
    if (score >= 80) return 'ats-score high';
    if (score >= 60) return 'ats-score medium';
    return 'ats-score low';
  };

  return (
    <div className="h-full">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{resumeData.title}</h1>
              <div className="flex items-center gap-3 mt-1">
                {atsScore && (
                  <div className={`ats-score ${getAtsScoreColor(atsScore.score)} flex items-center gap-1`}>
                    {atsScore.score >= 80 ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : atsScore.score >= 60 ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    ATS Score: {atsScore.score}%
                  </div>
                )}
                {lastSaved && (
                  <span className="text-sm text-slate-500">
                    Saved {lastSaved.toLocaleTimeString()}
                  </span>
                )}
                {isSaving && (
                  <span className="text-sm text-blue-600 animate-pulse">Saving...</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAutoSaveEnabled(!autoSaveEnabled)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                autoSaveEnabled
                  ? 'bg-green-100 text-green-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              Auto-save: {autoSaveEnabled ? 'On' : 'Off'}
            </button>
            <button
              onClick={() => handlePreview()}
              className="btn btn-secondary btn-sm"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={isSaving}
              className="btn btn-secondary btn-sm"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handleExport}
              className="btn btn-success btn-sm"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex h-[calc(100vh-73px)]">
        {/* Left Panel - Editor */}
        <div className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 max-w-4xl">
            {/* AI Suggestions */}
            <AISuggestions
              resumeId={resumeId}
              resumeData={resumeData}
              onUpdate={setResumeData}
            />

            {/* Resume Editor */}
            <ResumeEditor
              resumeData={resumeData}
              onChange={setResumeData}
              onSave={() => handleSave(false)}
            />
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="hidden xl:block w-96 border-l border-slate-200 bg-white">
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-900">Live Preview</h3>
            </div>
            <div className="flex-1 overflow-auto">
              <ResumePreview resumeData={resumeData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Import Action hook when implementing AI features
import { useAction } from 'convex/react';
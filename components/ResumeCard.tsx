'use client';

import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Doc } from '@/convex/_generated/dataModel';
import Link from 'next/link';
import { MoreVertical, Download, Eye, Trash2, Copy, Edit } from 'lucide-react';
import { useState } from 'react';

interface ResumeCardProps {
  resume: Doc<'resumes'>;
}

export function ResumeCard({ resume }: ResumeCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);

  const deleteResume = useMutation(api.resumes.deleteResume);
  const duplicateResume = useMutation(api.resumes.duplicateResume);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this resume?')) {
      setIsDeleting(true);
      try {
        await deleteResume({ resumeId: resume._id });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleDuplicate = async () => {
    setIsDuplicating(true);
    try {
      await duplicateResume({ resumeId: resume._id });
    } finally {
      setIsDuplicating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="card card-hover p-6 relative group">
      {/* Action Menu */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
        {showMenu && (
          <div className="absolute right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-10 min-w-[180px]">
            <Link
              href={`/dashboard/resume/${resume._id}`}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit Resume
            </Link>
            <button
              onClick={handleDuplicate}
              disabled={isDuplicating}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors w-full disabled:opacity-50"
            >
              <Copy className="w-4 h-4" />
              {isDuplicating ? 'Duplicating...' : 'Duplicate'}
            </button>
            <Link
              href={`/dashboard/resume/${resume._id}/preview`}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-4 h-4" />
              Preview
            </Link>
            <button className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors w-full">
              <Download className="w-4 h-4" />
              Export PDF
            </button>
            <div className="border-t border-slate-200 my-1"></div>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors w-full disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mb-4">
        <Link
          href={`/dashboard/resume/${resume._id}`}
          className="group-hover:text-blue-600 transition-colors"
        >
          <h3 className="text-xl font-semibold text-slate-900 mb-2 line-clamp-2">
            {resume.title}
          </h3>
        </Link>

        {resume.personalInfo?.fullName && (
          <p className="text-slate-600 text-sm mb-1">{resume.personalInfo.fullName}</p>
        )}

        {resume.personalInfo?.email && (
          <p className="text-slate-500 text-sm mb-3">{resume.personalInfo.email}</p>
        )}

        {resume.summary && (
          <p className="text-slate-600 text-sm line-clamp-3 mb-4">
            {resume.summary}
          </p>
        )}

        {/* Quick Stats */}
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1">
            <Briefcase className="w-4 h-4" />
            {resume.experience.length} experiences
          </span>
          <span className="flex items-center gap-1">
            <GraduationCap className="w-4 h-4" />
            {resume.education.length} education
          </span>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(resume.status)}`}>
          {resume.status.charAt(0).toUpperCase() + resume.status.slice(1)}
        </span>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/resume/${resume._id}/preview`}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
          </Link>
          <button className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Last Updated */}
      <p className="text-xs text-slate-400 mt-3">
        Updated {new Date(resume.updatedAt).toLocaleDateString()}
      </p>
    </div>
  );
}

// Import needed icons
import { Briefcase, GraduationCap } from 'lucide-react';
'use client';

import { useState } from 'react';
import { User, MapPin, Mail, Phone, Globe, Briefcase, GraduationCap, Code, FolderOpen } from 'lucide-react';

interface ResumePreviewProps {
  resumeData: any;
}

export function ResumePreview({ resumeData }: ResumePreviewProps) {
  const [activeTemplate, setActiveTemplate] = useState('professional');

  const templates = [
    { id: 'professional', name: 'Professional', color: 'from-blue-50 to-slate-50' },
    { id: 'modern', name: 'Modern', color: 'from-slate-50 to-gray-50' },
    { id: 'creative', name: 'Creative', color: 'from-amber-50 to-orange-50' },
  ];

  const getTemplateStyles = () => {
    switch (activeTemplate) {
      case 'modern':
        return {
          header: 'bg-slate-100 border-b-2 border-slate-300',
          sectionTitle: 'font-bold text-slate-900 border-b-2 border-slate-400 pb-1',
          sectionSpacing: 'mb-4',
        };
      case 'creative':
        return {
          header: 'bg-gradient-to-r from-amber-100 to-orange-100 border-b-2 border-amber-300',
          sectionTitle: 'font-bold text-slate-900 border-b-2 border-amber-500 pb-1',
          sectionSpacing: 'mb-4',
        };
      default:
        return {
          header: 'bg-gradient-to-r from-blue-50 to-indigo-100 border-b-2 border-blue-500',
          sectionTitle: 'font-bold text-slate-900 border-b-2 border-blue-500 pb-1',
          sectionSpacing: 'mb-6',
        };
    }
  };

  const styles = getTemplateStyles();

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Present';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Template Selector */}
      <div className="border-b border-slate-200 p-4">
        <h3 className="font-semibold text-slate-900 mb-3">Choose Template</h3>
        <div className="grid grid-cols-3 gap-2">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => setActiveTemplate(template.id)}
              className={`p-3 rounded-lg border-2 transition-all ${
                activeTemplate === template.id
                  ? 'border-blue-500 shadow-md'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className={`h-8 ${template.color} rounded mb-2`}></div>
              <p className="text-xs font-medium text-slate-700">{template.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Resume Preview */}
      <div className="flex-1 overflow-auto bg-slate-50 p-6">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden" style={{ minHeight: '842px' }}>
          {/* Header */}
          <div className={`p-6 ${styles.header}`}>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">
              {resumeData.personalInfo?.fullName || 'Your Name'}
            </h1>
            <p className="text-lg text-slate-700 mb-3">
              {resumeData.personalInfo?.professionalTitle || 'Your Professional Title'}
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              {resumeData.personalInfo?.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {resumeData.personalInfo.email}
                </span>
              )}
              {resumeData.personalInfo?.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {resumeData.personalInfo.phone}
                </span>
              )}
              {resumeData.personalInfo?.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {resumeData.personalInfo.location}
                </span>
              )}
              {resumeData.personalInfo?.linkedin && (
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  LinkedIn
                </span>
              )}
            </div>
          </div>

          <div className="p-6">
            {/* Professional Summary */}
            {resumeData.summary && (
              <div className={styles.sectionSpacing}>
                <h2 className={styles.sectionTitle}>PROFESSIONAL SUMMARY</h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {resumeData.summary}
                </p>
              </div>
            )}

            {/* Experience */}
            {resumeData.experience?.length > 0 && (
              <div className={styles.sectionSpacing}>
                <h2 className={styles.sectionTitle}>PROFESSIONAL EXPERIENCE</h2>
                {resumeData.experience.map((exp: any, index: number) => (
                  <div key={index} className="mb-4">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-semibold text-slate-900">{exp.position}</h3>
                      <span className="text-sm text-slate-600">
                        {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mb-2">{exp.company}, {exp.location || ''}</p>
                    <p className="text-sm text-slate-700">{exp.description}</p>
                    {exp.achievements?.length > 0 && (
                      <ul className="text-sm text-slate-700 mt-2 space-y-1">
                        {exp.achievements.map((achievement: string, achIndex: number) => (
                          <li key={achIndex} className="ml-4">• {achievement}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Education */}
            {resumeData.education?.length > 0 && (
              <div className={styles.sectionSpacing}>
                <h2 className={styles.sectionTitle}>EDUCATION</h2>
                {resumeData.education.map((edu: any, index: number) => (
                  <div key={index} className="mb-3">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-semibold text-slate-900">{edu.degree} in {edu.field}</h3>
                      <span className="text-sm text-slate-600">
                        {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{edu.institution}</p>
                    {edu.gpa && (
                      <p className="text-sm text-slate-600">GPA: {edu.gpa}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Skills */}
            {resumeData.skills?.length > 0 && (
              <div className={styles.sectionSpacing}>
                <h2 className={styles.sectionTitle}>SKILLS</h2>
                {resumeData.skills.map((skillGroup: any, index: number) => (
                  <div key={index} className="mb-2">
                    <p className="text-sm font-semibold text-slate-900 mb-1">
                      {skillGroup.category.charAt(0).toUpperCase() + skillGroup.category.slice(1)}:
                    </p>
                    <p className="text-sm text-slate-700">
                      {skillGroup.skills.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Projects */}
            {resumeData.projects?.length > 0 && (
              <div className={styles.sectionSpacing}>
                <h2 className={styles.sectionTitle}>PROJECTS</h2>
                {resumeData.projects.map((project: any, index: number) => (
                  <div key={index} className="mb-3">
                    <h3 className="font-semibold text-slate-900">{project.name}</h3>
                    <p className="text-sm text-slate-700 mb-1">{project.description}</p>
                    {project.technologies?.length > 0 && (
                      <p className="text-sm text-slate-600">
                        <strong>Technologies:</strong> {project.technologies.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="border-t border-slate-200 p-4">
        <div className="text-center">
          <p className="text-xs text-slate-500 mb-2">
            Resume preview • {activeTemplate} template
          </p>
          <div className="flex justify-center gap-2">
            <button className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors">
              Export PDF
            </button>
            <button className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-lg hover:bg-green-200 transition-colors">
              Print
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
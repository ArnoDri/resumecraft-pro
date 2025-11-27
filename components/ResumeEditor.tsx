'use client';

import { useState } from 'react';
import { useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import {
  User,
  Briefcase,
  GraduationCap,
  Code,
  FolderOpen,
  Plus,
  Trash2,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ResumeEditorProps {
  resumeData: any;
  onChange: (data: any) => void;
  onSave: () => void;
}

export function ResumeEditor({ resumeData, onChange, onSave }: ResumeEditorProps) {
  const [expandedSections, setExpandedSections] = useState({
    personal: true,
    summary: true,
    experience: true,
    education: true,
    skills: true,
    projects: true,
  });

  const [isLoadingAI, setIsLoadingAI] = useState<{ [key: string]: boolean }>({});
  const enhanceContent = useAction(api.ai.enhanceContent);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleInputChange = (field: string, value: any) => {
    onChange({
      ...resumeData,
      [field]: value,
    });
    onSave();
  };

  const handlePersonalInfoChange = (field: string, value: string) => {
    onChange({
      ...resumeData,
      personalInfo: {
        ...resumeData.personalInfo,
        [field]: value,
      },
    });
    onSave();
  };

  const addExperience = () => {
    const newExperience = {
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      achievements: [],
    };
    onChange({
      ...resumeData,
      experience: [...resumeData.experience, newExperience],
    });
    onSave();
  };

  const updateExperience = (index: number, field: string, value: any) => {
    const updatedExperience = [...resumeData.experience];
    updatedExperience[index] = {
      ...updatedExperience[index],
      [field]: value,
    };
    onChange({
      ...resumeData,
      experience: updatedExperience,
    });
    onSave();
  };

  const removeExperience = (index: number) => {
    onChange({
      ...resumeData,
      experience: resumeData.experience.filter((_, i) => i !== index),
    });
    onSave();
  };

  const addEducation = () => {
    const newEducation = {
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      gpa: null,
    };
    onChange({
      ...resumeData,
      education: [...resumeData.education, newEducation],
    });
    onSave();
  };

  const updateEducation = (index: number, field: string, value: any) => {
    const updatedEducation = [...resumeData.education];
    updatedEducation[index] = {
      ...updatedEducation[index],
      [field]: value,
    };
    onChange({
      ...resumeData,
      education: updatedEducation,
    });
    onSave();
  };

  const removeEducation = (index: number) => {
    onChange({
      ...resumeData,
      education: resumeData.education.filter((_, i) => i !== index),
    });
    onSave();
  };

  const handleAIEnhance = async (field: string, context: string) => {
    setIsLoadingAI(prev => ({ ...prev, [field]: true }));
    try {
      const enhancedContent = await enhanceContent({
        content: context,
        type: field,
      });

      // Update the appropriate field with enhanced content
      if (field === 'summary') {
        onChange({
          ...resumeData,
          summary: enhancedContent,
        });
      }
      onSave();
    } catch (error) {
      console.error('AI enhancement failed:', error);
    } finally {
      setIsLoadingAI(prev => ({ ...prev, [field]: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <div className="form-section">
        <div
          className="flex items-center justify-between cursor-pointer mb-4"
          onClick={() => toggleSection('personal')}
        >
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <User className="w-5 h-5 text-blue-500" />
            Personal Information
          </h3>
          {expandedSections.personal ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>

        {expandedSections.personal && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="John Doe"
                value={resumeData.personalInfo?.fullName || ''}
                onChange={(e) => handlePersonalInfoChange('fullName', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Professional Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="Software Engineer"
                value={resumeData.personalInfo?.professionalTitle || ''}
                onChange={(e) => handlePersonalInfoChange('professionalTitle', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="john@example.com"
                value={resumeData.personalInfo?.email || ''}
                onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+1 (555) 123-4567"
                value={resumeData.personalInfo?.phone || ''}
                onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                placeholder="San Francisco, CA"
                value={resumeData.personalInfo?.location || ''}
                onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">LinkedIn Profile</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://linkedin.com/in/johndoe"
                value={resumeData.personalInfo?.linkedin || ''}
                onChange={(e) => handlePersonalInfoChange('linkedin', e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Website</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://johndoe.com"
                value={resumeData.personalInfo?.website || ''}
                onChange={(e) => handlePersonalInfoChange('website', e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Professional Summary */}
      <div className="form-section">
        <div
          className="flex items-center justify-between cursor-pointer mb-4"
          onClick={() => toggleSection('summary')}
        >
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Briefcase className="w-5 h-5 text-blue-500" />
            Professional Summary
          </h3>
          {expandedSections.summary ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>

        {expandedSections.summary && (
          <div>
            <label className="form-label">Summary</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Write a compelling summary of your professional background..."
              value={resumeData.summary || ''}
              onChange={(e) => handleInputChange('summary', e.target.value)}
            />
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={() => handleAIEnhance('summary', resumeData.summary)}
                disabled={isLoadingAI.summary}
                className="btn btn-primary btn-sm"
              >
                <Zap className="w-4 h-4" />
                {isLoadingAI.summary ? 'AI Working...' : 'AI Enhance'}
              </button>
              <span className="text-sm text-slate-500">
                {resumeData.summary?.length || 0} words
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Work Experience */}
      <div className="form-section">
        <div
          className="flex items-center justify-between cursor-pointer mb-4"
          onClick={() => toggleSection('experience')}
        >
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Briefcase className="w-5 h-5 text-blue-500" />
            Work Experience
          </h3>
          {expandedSections.experience ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>

        {expandedSections.experience && (
          <div className="space-y-4">
            {resumeData.experience?.map((exp: any, index: number) => (
              <div key={index} className="border border-slate-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-semibold text-slate-900">Experience {index + 1}</h4>
                  <button
                    onClick={() => removeExperience(index)}
                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Job Title"
                    value={exp.position || ''}
                    onChange={(e) => updateExperience(index, 'position', e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Company"
                    value={exp.company || ''}
                    onChange={(e) => updateExperience(index, 'company', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <input
                    type="month"
                    className="form-input"
                    value={exp.startDate || ''}
                    onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                  />
                  <input
                    type="month"
                    className="form-input"
                    value={exp.endDate || ''}
                    onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                  />
                </div>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder="Describe your responsibilities and achievements..."
                  value={exp.description || ''}
                  onChange={(e) => updateExperience(index, 'description', e.target.value)}
                />
              </div>
            ))}
            <button
              onClick={addExperience}
              className="btn btn-secondary w-full"
            >
              <Plus className="w-5 h-5" />
              Add Experience
            </button>
          </div>
        )}
      </div>

      {/* Education */}
      <div className="form-section">
        <div
          className="flex items-center justify-between cursor-pointer mb-4"
          onClick={() => toggleSection('education')}
        >
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <GraduationCap className="w-5 h-5 text-blue-500" />
            Education
          </h3>
          {expandedSections.education ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>

        {expandedSections.education && (
          <div className="space-y-4">
            {resumeData.education?.map((edu: any, index: number) => (
              <div key={index} className="border border-slate-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-semibold text-slate-900">Education {index + 1}</h4>
                  <button
                    onClick={() => removeEducation(index)}
                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Degree"
                    value={edu.degree || ''}
                    onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Institution"
                    value={edu.institution || ''}
                    onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Field of Study"
                    value={edu.field || ''}
                    onChange={(e) => updateEducation(index, 'field', e.target.value)}
                  />
                  <input
                    type="number"
                    className="form-input"
                    placeholder="GPA (optional)"
                    step="0.01"
                    value={edu.gpa || ''}
                    onChange={(e) => updateEducation(index, 'gpa', parseFloat(e.target.value))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="month"
                    className="form-input"
                    value={edu.startDate || ''}
                    onChange={(e) => updateEducation(index, 'startDate', e.target.value)}
                  />
                  <input
                    type="month"
                    className="form-input"
                    value={edu.endDate || ''}
                    onChange={(e) => updateEducation(index, 'endDate', e.target.value)}
                  />
                </div>
              </div>
            ))}
            <button
              onClick={addEducation}
              className="btn btn-secondary w-full"
            >
              <Plus className="w-5 h-5" />
              Add Education
            </button>
          </div>
        )}
      </div>

      {/* Skills */}
      <div className="form-section">
        <div
          className="flex items-center justify-between cursor-pointer mb-4"
          onClick={() => toggleSection('skills')}
        >
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Code className="w-5 h-5 text-blue-500" />
            Skills
          </h3>
          {expandedSections.skills ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>

        {expandedSections.skills && (
          <div className="space-y-3">
            <div>
              <label className="form-label">Technical Skills</label>
              <input
                type="text"
                className="form-input"
                placeholder="JavaScript, Python, React, Node.js..."
                value={resumeData.skills?.find((s: any) => s.category === 'technical')?.skills?.join(', ') || ''}
                onChange={(e) => {
                  const skills = resumeData.skills || [];
                  const technicalIndex = skills.findIndex((s: any) => s.category === 'technical');
                  const updatedSkills = [...skills];
                  if (technicalIndex >= 0) {
                    updatedSkills[technicalIndex].skills = e.target.value.split(',').map(s => s.trim());
                  } else {
                    updatedSkills.push({
                      category: 'technical',
                      skills: e.target.value.split(',').map(s => s.trim())
                    });
                  }
                  handleInputChange('skills', updatedSkills);
                }}
              />
            </div>
            <div>
              <label className="form-label">Soft Skills</label>
              <input
                type="text"
                className="form-input"
                placeholder="Leadership, Communication, Problem Solving..."
                value={resumeData.skills?.find((s: any) => s.category === 'soft')?.skills?.join(', ') || ''}
                onChange={(e) => {
                  const skills = resumeData.skills || [];
                  const softIndex = skills.findIndex((s: any) => s.category === 'soft');
                  const updatedSkills = [...skills];
                  if (softIndex >= 0) {
                    updatedSkills[softIndex].skills = e.target.value.split(',').map(s => s.trim());
                  } else {
                    updatedSkills.push({
                      category: 'soft',
                      skills: e.target.value.split(',').map(s => s.trim())
                    });
                  }
                  handleInputChange('skills', updatedSkills);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
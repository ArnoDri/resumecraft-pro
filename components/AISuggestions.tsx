'use client';

import { useState, useEffect } from 'react';
import { useQuery, useAction } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { Lightbulb, X, Check, AlertCircle } from 'lucide-react';

interface AISuggestionsProps {
  resumeId: Id<'resumes'>;
  resumeData: any;
  onUpdate: (data: any) => void;
}

export function AISuggestions({ resumeId, resumeData, onUpdate }: AISuggestionsProps) {
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([]);
  const [isApplying, setIsApplying] = useState<{ [key: string]: boolean }>({});

  const suggestions = useQuery(api.ai.getResumeSuggestions, { resumeId });
  const applySuggestion = useAction(api.ai.applySuggestion);

  const handleApplySuggestion = async (suggestion: any) => {
    setIsApplying(prev => ({ ...prev, [suggestion.id]: true }));
    try {
      const updatedData = await applySuggestion({
        resumeId,
        suggestionId: suggestion.id,
        currentData: resumeData,
      });
      onUpdate(updatedData);
    } catch (error) {
      console.error('Failed to apply suggestion:', error);
    } finally {
      setIsApplying(prev => ({ ...prev, [suggestion.id]: false }));
    }
  };

  const handleDismissSuggestion = (suggestionId: string) => {
    setDismissedSuggestions(prev => [...prev, suggestionId]);
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'bullet_point':
        return <div className="w-2 h-2 bg-blue-500 rounded-full"></div>;
      case 'summary':
        return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      case 'keyword':
        return <AlertCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Lightbulb className="w-4 h-4 text-blue-500" />;
    }
  };

  const getSuggestionColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'from-red-50 to-pink-50 border-red-200';
      case 'medium':
        return 'from-amber-50 to-yellow-50 border-amber-200';
      default:
        return 'from-blue-50 to-indigo-50 border-blue-200';
    }
  };

  const activeSuggestions = suggestions?.filter(
    s => !dismissedSuggestions.includes(s.id)
  );

  if (!activeSuggestions || activeSuggestions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-yellow-500" />
        <h2 className="text-lg font-semibold text-slate-900">AI Suggestions</h2>
        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
          {activeSuggestions.length}
        </span>
      </div>

      {activeSuggestions.map((suggestion) => (
        <div
          key={suggestion.id}
          className={`ai-suggestion bg-gradient-to-r ${getSuggestionColor(suggestion.priority)}`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-1">
              {getSuggestionIcon(suggestion.type)}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 mb-1">
                {suggestion.title}
              </h3>
              <p className="text-sm text-slate-700 mb-3 leading-relaxed">
                {suggestion.description}
              </p>

              {suggestion.before && suggestion.after && (
                <div className="bg-white/50 rounded-lg p-3 mb-3">
                  <div className="text-xs font-medium text-slate-500 mb-1">Current:</div>
                  <div className="text-sm text-slate-600 italic mb-2">
                    "{suggestion.before}"
                  </div>
                  <div className="text-xs font-medium text-slate-500 mb-1">Suggested:</div>
                  <div className="text-sm text-slate-900 font-medium">
                    "{suggestion.after}"
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleApplySuggestion(suggestion)}
                  disabled={isApplying[suggestion.id]}
                  className="bg-white/80 hover:bg-white text-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  {isApplying[suggestion.id] ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border border-blue-600 border-t-transparent"></div>
                      Applying...
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3" />
                      Apply Suggestion
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDismissSuggestion(suggestion.id)}
                  className="text-slate-500 hover:text-slate-700 px-3 py-1 rounded text-sm transition-colors"
                >
                  Dismiss
                </button>
                <span className="text-xs text-slate-500 ml-auto">
                  {suggestion.impact} impact
                </span>
              </div>
            </div>
            <button
              onClick={() => handleDismissSuggestion(suggestion.id)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
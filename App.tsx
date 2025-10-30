import React, { useState } from 'react';
import { JobInput } from './components/JobInput';
import { OutputCard } from './components/OutputCard';
import { Chatbot } from './components/Chatbot';
import { generateCVContent } from './services/geminiService';
import { type CVContent } from './types';
import { LoadingSpinnerIcon, SparklesIcon } from './components/icons';

export default function App(): React.ReactElement {
  const [rawNotes, setRawNotes] = useState<string>('');
  const [cvContent, setCvContent] = useState<CVContent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isThinkingMode, setIsThinkingMode] = useState<boolean>(false);

  const handleGenerate = async () => {
    if (!rawNotes.trim()) {
      setError('Veuillez saisir quelques notes sur votre parcours.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setCvContent(null);

    try {
      const result = await generateCVContent(rawNotes, isThinkingMode);
      if (result) {
        setCvContent(result);
      } else {
        setError("Échec de l'analyse de la réponse de l'IA. Veuillez réessayer.");
      }
    } catch (e) {
      console.error(e);
      setError("Une erreur est survenue lors de la génération du CV. Veuillez vérifier la console pour plus de détails.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCVForCopy = (cv: CVContent): string => {
    let text = `${cv.contactInfo.name}\n`;
    text += `${cv.contactInfo.email} | ${cv.contactInfo.phone} | ${cv.contactInfo.linkedin}\n\n`;
    
    text += `RÉSUMÉ\n${'-'.repeat(20)}\n${cv.summary}\n\n`;

    text += `EXPÉRIENCE PROFESSIONNELLE\n${'-'.repeat(20)}\n`;
    cv.experience.forEach(exp => {
      text += `${exp.jobTitle.toUpperCase()} | ${exp.company}\n`;
      text += `${exp.dates}\n`;
      exp.responsibilities.forEach(resp => {
        text += `- ${resp}\n`;
      });
      text += '\n';
    });

    text += `FORMATION\n${'-'.repeat(20)}\n`;
    cv.education.forEach(edu => {
        text += `${edu.degree} - ${edu.university}\n`;
        text += `${edu.dates}\n\n`;
    });

    text += `COMPÉTENCES\n${'-'.repeat(20)}\n`;
    text += cv.skills.join(', ');

    return text;
  };

  const renderCV = (cv: CVContent) => {
    return (
      <div className="space-y-6 text-text-secondary">
        {/* Header */}
        <div className="text-center border-b border-border pb-4">
          <h2 className="text-3xl font-bold text-text-primary">{cv.contactInfo.name}</h2>
          <p className="text-sm">
            {cv.contactInfo.email} | {cv.contactInfo.phone} | <a href={cv.contactInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{cv.contactInfo.linkedin}</a>
          </p>
        </div>

        {/* Summary */}
        <div>
          <h3 className="text-lg font-bold text-text-primary border-b border-primary/50 mb-2 pb-1">RÉSUMÉ</h3>
          <p className="text-sm">{cv.summary}</p>
        </div>

        {/* Experience */}
        <div>
          <h3 className="text-lg font-bold text-text-primary border-b border-primary/50 mb-3 pb-1">EXPÉRIENCE PROFESSIONNELLE</h3>
          <div className="space-y-4">
            {cv.experience.map((exp, index) => (
              <div key={index}>
                <div className="flex justify-between items-baseline">
                  <h4 className="font-semibold text-text-primary">{exp.jobTitle}</h4>
                  <p className="text-xs font-mono">{exp.dates}</p>
                </div>
                <p className="text-sm italic">{exp.company}</p>
                <ul className="list-disc list-inside mt-1 space-y-1 text-sm">
                  {exp.responsibilities.map((resp, i) => <li key={i}>{resp}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        
        {/* Education */}
        <div>
          <h3 className="text-lg font-bold text-text-primary border-b border-primary/50 mb-3 pb-1">FORMATION</h3>
           {cv.education.map((edu, index) => (
              <div key={index} className="mb-2">
                <div className="flex justify-between items-baseline">
                  <h4 className="font-semibold text-text-primary">{edu.degree}</h4>
                   <p className="text-xs font-mono">{edu.dates}</p>
                </div>
                <p className="text-sm italic">{edu.university}</p>
              </div>
            ))}
        </div>

        {/* Skills */}
        <div>
          <h3 className="text-lg font-bold text-text-primary border-b border-primary/50 mb-2 pb-1">COMPÉTENCES</h3>
          <div className="flex flex-wrap gap-2">
            {cv.skills.map((skill, index) => (
              <span key={index} className="bg-gray-800/80 text-xs font-medium text-primary px-2.5 py-1 rounded-full">{skill}</span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans">
      <header className="py-6 px-4 md:px-8 border-b border-border">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <SparklesIcon className="w-8 h-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Créateur de CV IA</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="lg:sticky lg:top-8">
            <JobInput
              rawNotes={rawNotes}
              setRawNotes={setRawNotes}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              isThinkingMode={isThinkingMode}
              setIsThinkingMode={setIsThinkingMode}
            />
          </div>

          <div className="space-y-8">
            {isLoading && (
              <div className="flex flex-col items-center justify-center p-12 bg-card rounded-lg border border-border">
                <LoadingSpinnerIcon className="w-12 h-12 text-primary" />
                <p className="mt-4 text-text-secondary">Génération de votre CV, veuillez patienter...</p>
                {isThinkingMode && <p className="text-sm text-primary animate-pulse mt-2">Mode Réflexion activé pour une meilleure qualité.</p>}
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">
                <p className="font-bold">Erreur</p>
                <p>{error}</p>
              </div>
            )}

            {cvContent && (
              <OutputCard title="Votre CV Généré" copyContent={formatCVForCopy(cvContent)}>
                {renderCV(cvContent)}
              </OutputCard>
            )}
          </div>
        </div>
      </main>
      <Chatbot />
    </div>
  );
}
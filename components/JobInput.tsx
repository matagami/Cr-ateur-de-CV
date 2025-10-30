import React from 'react';
import { BrainCircuitIcon, LoadingSpinnerIcon } from './icons';

interface JobInputProps {
  rawNotes: string;
  setRawNotes: (notes: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  isThinkingMode: boolean;
  setIsThinkingMode: (value: boolean) => void;
}

export const JobInput: React.FC<JobInputProps> = ({
  rawNotes,
  setRawNotes,
  onGenerate,
  isLoading,
  isThinkingMode,
  setIsThinkingMode
}) => {
  return (
    <div className="bg-card p-6 rounded-lg border border-border shadow-lg space-y-4">
      <h2 className="text-xl font-bold text-text-primary">Partage ton parcours</h2>
      <p className="text-text-secondary">
        Écris ici tout ce que tu as fait : emplois, études, formations, projets, qualités, compétences, expériences de bénévolat, etc.
Plus tu donnes de détails, plus ton CV sera complet et représentatif de ton profil !
      </p>
      
      <textarea
        value={rawNotes}
        onChange={(e) => setRawNotes(e.target.value)}
        placeholder="ex: Expérience: Caissier au Dépanneur ABC 2022-2024, service client, gestion de la caisse. Nettoyage chez Propre&Net, respect des normes d'hygiène. Compétences: Ponctualité, travail d'équipe, bilingue..."
        className="w-full h-48 p-3 bg-background border border-border rounded-md focus:ring-2 focus:ring-primary focus:outline-none transition-shadow duration-200 text-text-secondary"
        disabled={isLoading}
      />

      <div className="flex items-center justify-between bg-gray-800/50 p-3 rounded-md">
        <div className="flex items-center space-x-2">
          <BrainCircuitIcon className="w-6 h-6 text-primary"/>
          <div>
            <label htmlFor="thinking-mode" className="font-semibold text-text-primary">Mode Réflexion</label>
            <p className="text-xs text-text-secondary">Pour une rédaction de qualité supérieure.</p>
          </div>
        </div>
        <button
          onClick={() => setIsThinkingMode(!isThinkingMode)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${isThinkingMode ? 'bg-primary' : 'bg-gray-600'}`}
          id="thinking-mode"
          disabled={isLoading}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${isThinkingMode ? 'translate-x-6' : 'translate-x-1'}`}
          />
        </button>
      </div>

      <button
        onClick={onGenerate}
        disabled={isLoading || !rawNotes.trim()}
        className="w-full flex items-center justify-center bg-primary text-white font-bold py-3 px-4 rounded-md hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background transition-all duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <LoadingSpinnerIcon className="w-5 h-5 mr-2" />
            Génération...
          </>
        ) : (
          'Générer mon CV'
        )}
      </button>
    </div>
  );
};
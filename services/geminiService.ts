import { GoogleGenAI, Type, Chat } from "@google/genai";
import { type CVContent } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const cvContentSchema = {
  type: Type.OBJECT,
  properties: {
    contactInfo: {
        type: Type.OBJECT,
        properties: {
            name: { type: Type.STRING, description: "Le nom complet du candidat." },
            email: { type: Type.STRING, description: "L'adresse e-mail du candidat." },
            phone: { type: Type.STRING, description: "Le numéro de téléphone du candidat." },
            linkedin: { type: Type.STRING, description: "L'URL du profil LinkedIn du candidat." },
        },
        required: ["name", "email", "phone", "linkedin"],
    },
    summary: {
      type: Type.STRING,
      description: "Un résumé professionnel de 2 à 4 phrases mettant en évidence les compétences clés et les objectifs de carrière du candidat."
    },
    experience: {
      type: Type.ARRAY,
      description: "Une liste des expériences professionnelles du candidat, de la plus récente à la plus ancienne.",
      items: {
        type: Type.OBJECT,
        properties: {
          jobTitle: { type: Type.STRING, description: "L'intitulé du poste." },
          company: { type: Type.STRING, description: "Le nom de l'entreprise." },
          dates: { type: Type.STRING, description: "Les dates de début et de fin (par ex: 'Janvier 2020 - Présent')." },
          responsibilities: {
            type: Type.ARRAY,
            description: "Une liste de 3 à 5 points décrivant les principales responsabilités et réalisations.",
            items: { type: Type.STRING }
          }
        },
        required: ["jobTitle", "company", "dates", "responsibilities"]
      }
    },
    education: {
        type: Type.ARRAY,
        description: "Une liste des formations et diplômes du candidat.",
        items: {
            type: Type.OBJECT,
            properties: {
                degree: { type: Type.STRING, description: "Le nom du diplôme (par ex: 'Master en Informatique')." },
                university: { type: Type.STRING, description: "Le nom de l'université ou de l'école." },
                dates: { type: Type.STRING, description: "Les dates d'obtention du diplôme." },
            },
            required: ["degree", "university", "dates"]
        }
    },
    skills: {
        type: Type.ARRAY,
        description: "Une liste des compétences techniques et non techniques pertinentes.",
        items: { type: Type.STRING }
    }
  },
  required: ["contactInfo", "summary", "experience", "education", "skills"]
};


export const generateCVContent = async (rawNotes: string, isThinkingMode: boolean): Promise<CVContent | null> => {
    const modelName = isThinkingMode ? 'gemini-2.5-pro' : 'gemini-2.5-flash';

    let prompt = `
Vous êtes un rédacteur de CV professionnel et un coach de carrière expert. Votre mission est de transformer les notes brutes d'un utilisateur en un CV complet, bien structuré et percutant.

En vous basant sur les notes suivantes, générez un CV complet au format JSON. Assurez-vous de bien organiser les informations dans les sections appropriées : informations de contact, résumé, expérience, formation et compétences. Adoptez un ton professionnel et mettez en valeur les réalisations du candidat.
`;

    if (isThinkingMode) {
        prompt += `
        
**Instructions Avancées (Mode Réflexion) :**
- **Synthèse Stratégique :** Allez au-delà de la simple retranscription. Analysez en profondeur les notes pour synthétiser un résumé de carrière qui non seulement récapitule l'expérience, mais qui crée aussi un narratif professionnel cohérent et attractif.
- **Quantification des Réalisations :** Lorsque c'est possible, transformez les responsabilités en réalisations quantifiables. Par exemple, si l'utilisateur écrit "géré les stocks", vous pourriez formuler "Optimisation de la gestion des stocks, réduisant les erreurs de 15%". Soyez créatif mais plausible si les chiffres ne sont pas fournis.
- **Verbes d'Action percutants :** Utilisez un langage dynamique. Commencez chaque point de description de poste par un verbe d'action fort (ex: "Développé", "Orchestré", "Implémenté", "Optimisé") plutôt que des termes passifs.
- **Inférence de Compétences :** Déduisez des compétences implicites à partir des expériences décrites. Si un utilisateur mentionne avoir géré des plaintes clients, vous devez en déduire et ajouter des compétences comme "Résolution de problèmes", "Communication interpersonnelle" et "Gestion de la relation client".
- **Polissage et Cohérence :** Assurez une cohérence parfaite dans tout le document, que ce soit dans le format des dates, le ton employé ou la terminologie. Le résultat doit être impeccable.
`;
    }

    prompt += `

Notes brutes de l'utilisateur :
---
${rawNotes}
---

Veuillez fournir le résultat au format JSON spécifié, en respectant scrupuleusement le schéma.
`;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: cvContentSchema,
                ...(isThinkingMode && { thinkingConfig: { thinkingBudget: 32768 } }),
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        
        if (parsedJson.contactInfo && parsedJson.summary && Array.isArray(parsedJson.experience)) {
            return parsedJson as CVContent;
        }
        
        return null;
    } catch (error) {
        console.error("Error generating CV content:", error);
        throw error;
    }
};

export const createChat = (): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: "Vous êtes un coach de carrière et un expert en rédaction de CV. Fournissez des conseils utiles sur la création de CV, les lettres de motivation et la recherche d'emploi. Soyez encourageant et professionnel.",
        }
    });
};
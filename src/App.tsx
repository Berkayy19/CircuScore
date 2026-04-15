import React, { useState } from 'react';
import './App.css';

// --- DATENMODELLE ---
type Industry = 'Schreinerei' | 'IT & Elektronik' | 'Baugewerbe' | 'Allgemein';
type QuestionType = 'radio' | 'number';

type Question = {
    id: string;
    industry: Industry[];
    text: string;
    type: QuestionType;
    options?: { label: string; points: number; requiresProof?: boolean }[];
    min?: number;
    max?: number;
    thresholdForProof?: number;
};

// --- FRAGEN-DATENBANK ---
const QUESTIONS: Question[] = [
    {
        id: 'q_holz',
        industry: ['Schreinerei'],
        text: 'Wie viel Prozent Ihrer Holzabfälle (Späne/Verschnitt) werden in einem geschlossenen Kreislauf wiederverwertet?',
        type: 'number',
        min: 0,
        max: 100,
        thresholdForProof: 50,
    },
    {
        id: 'q_it',
        industry: ['IT & Elektronik'],
        text: 'Bieten Sie für Ihre verkauften Geräte ein "Refurbished"-Rücknahmeprogramm an?',
        type: 'radio',
        options: [
            { label: 'Ja, zertifiziert (Beweis nötig)', points: 40, requiresProof: true },
            { label: 'Wir nehmen Altgeräte nur zurück', points: 15 },
            { label: 'Nein', points: 0 },
        ],
    },
    {
        id: 'q_allgemein_1',
        industry: ['Schreinerei', 'IT & Elektronik', 'Baugewerbe', 'Allgemein'],
        text: 'Besitzen Sie ein offizielles ISO 14001 Umwelt-Zertifikat?',
        type: 'radio',
        options: [
            { label: 'Ja (Zertifikat hochladen)', points: 50, requiresProof: true },
            { label: 'Nein', points: 0 },
        ],
    }
];

export default function App() {
    const [step, setStep] = useState<'start' | 'industry' | 'form' | 'result'>('start');
    const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(null);

    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [uploadedFiles, setUploadedFiles] = useState<Record<string, File>>({});
    const [fileErrors, setFileErrors] = useState<Record<string, string>>({});

    const getRelevantQuestions = () => QUESTIONS.filter(q => q.industry.includes(selectedIndustry || 'Allgemein'));

    const needsProof = (q: Question) => {
        const answer = answers[q.id];
        if (answer === undefined || answer === '') return false;
        if (q.type === 'radio') {
            return q.options?.find(o => o.points === answer)?.requiresProof || false;
        }
        return q.type === 'number' && answer >= (q.thresholdForProof || 999);
    };

    const handleFileUpload = (qId: string, event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf' && file.type !== 'image/png') {
            setFileErrors(prev => ({ ...prev, [qId]: 'Falsches Format: Bitte laden Sie eine PDF oder PNG Datei hoch.' }));
            const newUploads = {...uploadedFiles};
            delete newUploads[qId];
            setUploadedFiles(newUploads);
            return;
        }

        setFileErrors(prev => ({ ...prev, [qId]: '' }));
        setUploadedFiles(prev => ({ ...prev, [qId]: file }));
    };

    const isFormValid = () => {
        return getRelevantQuestions().every(q => {
            if (answers[q.id] === undefined || answers[q.id] === '') return false;
            if (needsProof(q) && !uploadedFiles[q.id]) return false;
            return true;
        });
    };

    return (
        <div className="container">
            <div className="header">
                <h1>CircuScore</h1>
                <p className="subtitle">Nachhaltigkeits-Rating für lokale KMU-Kredite</p>
            </div>

            {/* SCHRITT 1: START */}
            {step === 'start' && (
                <div className="card text-center">
                    <h2>Willkommen beim Rating</h2>
                    <p>Dieses Tool bewertet Ihre Kreislauffähigkeit in wenigen Minuten. Halten Sie notwendige Belege als PDF oder PNG bereit.</p>
                    <button className="btn-primary mt-4" onClick={() => setStep('industry')}>
                        Bewertung starten
                    </button>
                </div>
            )}

            {/* SCHRITT 2: BRANCHE WÄHLEN */}
            {step === 'industry' && (
                <div className="card">
                    <h2 className="text-center mb-4">Wählen Sie Ihre Branche</h2>
                    <div className="industry-grid">
                        {(['Schreinerei', 'IT & Elektronik', 'Baugewerbe', 'Allgemein'] as Industry[]).map(ind => (
                            <button key={ind} className="industry-btn" onClick={() => { setSelectedIndustry(ind); setStep('form'); }}>
                                {ind}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* SCHRITT 3: FRAGEBOGEN */}
            {step === 'form' && (
                <div className="form-container">
                    <div className="industry-badge">Branche: {selectedIndustry}</div>
                    {getRelevantQuestions().map(q => (
                        <div key={q.id} className="card">
                            <div className="question-title">{q.text}</div>

                            {q.type === 'radio' && (
                                <div className="options-group">
                                    {q.options?.map((opt, idx) => (
                                        <label key={idx} className={`radio-label ${answers[q.id] === opt.points ? 'selected' : ''}`}>
                                            <input type="radio" name={q.id} value={opt.points} checked={answers[q.id] === opt.points} onChange={() => setAnswers({...answers, [q.id]: opt.points})} />
                                            <span>{opt.label}</span>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {q.type === 'number' && (
                                <div className="number-input-wrapper">
                                    <input type="number" className="number-input" placeholder={`Wert in %`} value={answers[q.id] || ''} onChange={(e) => setAnswers({...answers, [q.id]: Number(e.target.value)})} />
                                </div>
                            )}

                            {needsProof(q) && (
                                <div className={`upload-box ${uploadedFiles[q.id] ? 'has-file' : ''}`}>
                                    <div className="upload-header">
                                        <strong>📎 Beleg erforderlich</strong>
                                        <span className="upload-info">Nur PDF oder PNG</span>
                                    </div>
                                    <p className="upload-desc">Gemäss Richtlinien muss diese Angabe belegt werden.</p>
                                    <input type="file" accept=".pdf, image/png" className="file-input" onChange={(e) => handleFileUpload(q.id, e)} />
                                    {fileErrors[q.id] && <div className="error-text">{fileErrors[q.id]}</div>}
                                    {uploadedFiles[q.id] && !fileErrors[q.id] && <div className="file-success">✅ {uploadedFiles[q.id].name} hochgeladen</div>}
                                </div>
                            )}
                        </div>
                    ))}
                    <button className="btn-primary" disabled={!isFormValid()} onClick={() => setStep('result')}>
                        Antrag zur Prüfung einreichen
                    </button>
                </div>
            )}

            {/* SCHRITT 4: RESULTAT & PENDING STATUS */}
            {step === 'result' && (
                <div className="result-container">
                    <div className="status-banner">
                        <h2>⏳ Warten auf Genehmigung</h2>
                        <p>Ihr Antrag wurde erfasst. Dokumente werden innerhalb von <strong>24-48 Stunden</strong> manuell verifiziert.</p>
                        <p className="status-note">
                            <em>Sollten Belege während des Bankgesprächs nicht griffbereit gewesen sein, erhalten Sie einen Link per E-Mail, um diese später nachzureichen.</em>
                        </p>
                    </div>
                    <div className="card">
                        <h3 className="review-title">Eingereichte Dokumente</h3>
                        <ul className="review-list">
                            {getRelevantQuestions().filter(q => needsProof(q)).map(q => (
                                <li key={q.id} className="review-item">
                                    <span className="file-name">{uploadedFiles[q.id]?.name}</span>
                                    <span className="badge-pending">Ausstehend</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <button className="btn-secondary mt-4 w-100" onClick={() => { setStep('start'); setAnswers({}); setUploadedFiles({}); setSelectedIndustry(null); }}>
                        Neuen Antrag starten
                    </button>
                </div>
            )}
        </div>
    );
}
import { useState } from 'react';
import './App.css';

// --- DATENMODELL ---
type Option = { label: string; points: number };

type Question = {
    id: string;
    text: string;
    options: Option[];
    requiresUpload?: boolean;
};

// Unsere Fragen basierend auf der SWOT/TOWS Analyse
const QUESTIONS: Question[] = [
    {
        id: 'q1',
        text: '1. Wie hoch ist der Anteil an recycelten Materialien in Ihrer Produktion?',
        options: [
            { label: 'Über 50%', points: 40 },
            { label: '10% bis 50%', points: 20 },
            { label: 'Unter 10%', points: 0 },
        ],
        requiresUpload: true, // Wegen Greenwashing-Risiko!
    },
    {
        id: 'q2',
        text: '2. Bieten Sie einen Reparaturservice oder eine Produktrücknahme an?',
        options: [
            { label: 'Ja, vollständig etabliert', points: 30 },
            { label: 'Teilweise', points: 15 },
            { label: 'Nein', points: 0 },
        ],
    },
    {
        id: 'q3',
        text: '3. Nutzen Sie für teure Baumaschinen Leasing- oder Sharing-Modelle?',
        options: [
            { label: 'Ja, fast ausschliesslich', points: 30 },
            { label: 'Teilweise', points: 10 },
            { label: 'Nein, wir kaufen alles neu', points: 0 },
        ],
    }
];

// --- HAUPTKOMPONENTE ---
export default function App() {
    const [step, setStep] = useState<'start' | 'form' | 'result'>('start');
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [uploads, setUploads] = useState<Record<string, boolean>>({});

    // Berechnet, ob alle Fragen beantwortet wurden (und ob Pflicht-Uploads gemacht wurden)
    const isFormComplete = () => {
        for (const q of QUESTIONS) {
            if (answers[q.id] === undefined) return false;
            if (q.requiresUpload && answers[q.id] > 0 && !uploads[q.id]) return false;
        }
        return true;
    };

    const calculateTotalScore = () => {
        return Object.values(answers).reduce((sum, points) => sum + points, 0);
    };

    const handleOptionChange = (questionId: string, points: number) => {
        setAnswers(prev => ({ ...prev, [questionId]: points }));
    };

    const handleFileUpload = (questionId: string, event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setUploads(prev => ({ ...prev, [questionId]: true }));
        }
    };

    // --- RENDERING ---
    return (
        <div className="container">
            <div className="header">
                <h1>CircuScore</h1>
                <div className="subtitle">KMU Nachhaltigkeits-Rating für Regionalbanken</div>
            </div>

            {/* SCHRITT 1: START */}
            {step === 'start' && (
                <div style={{ textAlign: 'center' }}>
                    <h2>Willkommen im Berater-Dashboard</h2>
                    <p>Erfassen Sie die Kreislauffähigkeit des KMU-Kunden in unter 15 Minuten, um den Zinsrabatt für den Eco-Kredit zu berechnen.</p>
                    <button className="btn-primary" onClick={() => setStep('form')}>
                        Neue Bewertung starten
                    </button>
                </div>
            )}

            {/* SCHRITT 2: FRAGEBOGEN */}
            {step === 'form' && (
                <div>
                    {QUESTIONS.map((q) => (
                        <div key={q.id} className="card">
                            <div className="question-title">{q.text}</div>
                            <div className="options">
                                {q.options.map((opt, idx) => (
                                    <label key={idx} className="option-label">
                                        <input
                                            type="radio"
                                            name={q.id}
                                            value={opt.points}
                                            checked={answers[q.id] === opt.points}
                                            onChange={() => handleOptionChange(q.id, opt.points)}
                                        />
                                        {opt.label}
                                    </label>
                                ))}
                            </div>

                            {/* WT-Strategie: Beweis-Upload gegen Greenwashing */}
                            {q.requiresUpload && answers[q.id] > 0 && (
                                <div className="upload-section">
                                    <strong>⚠️ Verifizierung erforderlich:</strong> Da Punkte beansprucht werden, laden Sie bitte einen Beleg hoch (z.B. Recycling-Zertifikat oder Foto der Quittung).
                                    <br />
                                    <input
                                        type="file"
                                        className="upload-input"
                                        onChange={(e) => handleFileUpload(q.id, e)}
                                    />
                                </div>
                            )}
                        </div>
                    ))}

                    <button
                        className="btn-primary"
                        disabled={!isFormComplete()}
                        onClick={() => setStep('result')}
                    >
                        Score berechnen & Auswerten
                    </button>
                </div>
            )}

            {/* SCHRITT 3: RESULTAT */}
            {step === 'result' && (
                <div className="result-section">
                    <h2>Auswertung abgeschlossen</h2>
                    <div className="score-circle">
                        {calculateTotalScore()}
                    </div>
                    <p>Maximale Punktzahl: 100</p>

                    {calculateTotalScore() >= 60 ? (
                        <div className="success-text">
                            ✅ Zinsrabatt bewilligt! Das KMU erhält den Eco-Kredit (0.5% Zinsreduktion).
                        </div>
                    ) : (
                        <div className="fail-text">
                            ❌ Nicht ausreichend. Das KMU erhält den Standard-Kredit.
                        </div>
                    )}

                    <button
                        className="btn-primary"
                        style={{ marginTop: '40px', backgroundColor: '#666' }}
                        onClick={() => {
                            setAnswers({});
                            setUploads({});
                            setStep('start');
                        }}
                    >
                        Zurück zum Dashboard
                    </button>
                </div>
            )}
        </div>
    );
}
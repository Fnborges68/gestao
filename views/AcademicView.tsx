
import React, { useState, useRef } from 'react';
import { generateExam, correctExamByPhoto } from '../services/geminiService';
import { GeneratedExam, ExamCorrectionResult, View, SchoolInfo } from '../types';

interface Props {
  onNavigate: (view: View) => void;
  logoUrl?: string;
  schoolInfo: SchoolInfo;
}

const AcademicView: React.FC<Props> = ({ onNavigate, logoUrl, schoolInfo }) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'correct'>('generate');
  
  const [subject, setSubject] = useState('');
  const [topics, setTopics] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [exam, setExam] = useState<GeneratedExam | null>(null);
  const [showGabarito, setShowGabarito] = useState(false);
  const [includeInPrint, setIncludeInPrint] = useState(true);

  const [answerKey, setAnswerKey] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [correctionResult, setCorrectionResult] = useState<ExamCorrectionResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!subject || !topics) return;
    setLoading(true);
    setExam(null);
    try {
      const result = await generateExam(subject, topics, numQuestions);
      setExam(result);
    } catch (error) {
      alert('Erro na geração. Verifique os tópicos.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleStartCorrection = async () => {
    if (!selectedImage || !answerKey) {
      alert('Selecione uma foto da prova e informe o gabarito.');
      return;
    }
    setIsScanning(true);
    setCorrectionResult(null);
    try {
      const result = await correctExamByPhoto(selectedImage, answerKey);
      setCorrectionResult({
        ...result,
        score: Number(result.score)
      });
    } catch (error) {
      alert('Erro ao analisar imagem.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSaveExam = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex bg-white p-2 rounded-3xl shadow-sm border border-slate-100 max-w-fit no-print">
        <button onClick={() => setActiveTab('generate')} className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase transition-all ${activeTab === 'generate' ? 'bg-red-800 text-white shadow-lg' : 'text-slate-400'}`}>Gerar Prova</button>
        <button onClick={() => setActiveTab('correct')} className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase transition-all ${activeTab === 'correct' ? 'bg-red-800 text-white shadow-lg' : 'text-slate-400'}`}>Correção IA</button>
      </div>

      {activeTab === 'generate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 no-print h-fit sticky top-8">
            <h3 className="text-xl font-black text-red-900 uppercase italic mb-8">Gerador de Provas IA</h3>
            <div className="space-y-6">
              <input type="text" placeholder="Disciplina (Ex: Matemática)" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold" value={subject} onChange={(e) => setSubject(e.target.value)} />
              <textarea rows={4} placeholder="Tópicos da Prova (Ex: Equações de 2º grau, Trigonometria...)" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold" value={topics} onChange={(e) => setTopics(e.target.value)} />
              
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <label className="text-[10px] font-black uppercase text-slate-400">Nº Questões:</label>
                  <input type="number" min="1" max="15" className="w-20 px-4 py-2 bg-white border-2 border-slate-100 rounded-xl font-bold" value={numQuestions} onChange={(e) => setNumQuestions(parseInt(e.target.value))} />
                </div>
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIncludeInPrint(!includeInPrint)}>
                   <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${includeInPrint ? 'bg-red-800 border-red-800' : 'bg-white border-slate-300'}`}>
                      {includeInPrint && <i className="fas fa-check text-white text-[10px]"></i>}
                   </div>
                   <span className="text-[10px] font-black uppercase text-slate-500">Incluir Gabarito</span>
                </div>
              </div>

              <button onClick={handleGenerate} disabled={loading} className="w-full py-5 bg-red-800 text-white rounded-2xl font-black uppercase shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3">
                {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-magic"></i>}
                {loading ? 'Redigindo Questões...' : 'Gerar Avaliação'}
              </button>
            </div>
          </div>

          <div className={`bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden relative ${exam ? 'printable-report' : 'flex items-center justify-center min-h-[500px]'}`}>
            {exam ? (
              <div className="p-12 space-y-10">
                {/* CABEÇALHO OFICIAL */}
                <div className="flex justify-between items-start border-b-4 border-amber-500 pb-8">
                  <div className="flex items-center gap-6">
                    <img src={logoUrl} className="w-24 h-24 object-contain" alt="Logo" />
                    <div>
                      <h2 className="text-2xl font-black text-red-900 uppercase italic leading-none">{schoolInfo.name}</h2>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Avaliação de {exam.subject}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black text-red-800 uppercase tracking-widest">Ano Letivo 2025</p>
                    <p className="text-sm font-black text-slate-800">Unidade I</p>
                  </div>
                </div>

                {/* DADOS ALUNO */}
                <div className="grid grid-cols-4 gap-4 border-b border-slate-100 pb-8 text-[11px] font-bold">
                  <div className="col-span-3 border-b border-slate-300">NOME: _________________________________________________________________</div>
                  <div className="border-b border-slate-300">TURMA: _________</div>
                  <div className="col-span-2 border-b border-slate-300">PROFESSOR(A): __________________________________________</div>
                  <div className="border-b border-slate-300">DATA: ___/___/2025</div>
                  <div className="border-b border-slate-300">NOTA: _________</div>
                </div>

                {/* QUESTÕES */}
                <div className="space-y-12">
                  <h3 className="text-center text-xl font-black uppercase italic tracking-tighter text-red-950 underline decoration-amber-500 decoration-4 underline-offset-8 mb-16">{exam.title}</h3>
                  {exam.questions.map((q, idx) => (
                    <div key={idx} className="space-y-4 break-inside-avoid">
                      <p className="font-bold flex gap-4 text-slate-800 text-base leading-relaxed">
                        <span className="text-red-800 font-black">{idx + 1}.</span> {q.question}
                      </p>
                      <div className="pl-8 space-y-3">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-3 text-sm italic text-slate-600">
                            <div className="w-5 h-5 rounded-full border-2 border-slate-200 flex items-center justify-center text-[9px] font-black uppercase">
                              {String.fromCharCode(97 + oIdx)}
                            </div>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* FOLHA DE RESPOSTAS */}
                <div className="mt-20 p-8 bg-slate-50 rounded-[2rem] border-2 border-slate-200 break-inside-avoid">
                   <h4 className="text-[10px] font-black text-slate-800 uppercase text-center mb-6 tracking-[0.2em] border-b border-slate-200 pb-2">Folha de Respostas (Cartão do Aluno)</h4>
                   <div className="flex flex-wrap justify-center gap-8">
                      {exam.questions.map((_, idx) => (
                         <div key={idx} className="flex flex-col items-center gap-2">
                            <span className="text-[9px] font-black text-slate-400">Q{String(idx+1).padStart(2, '0')}</span>
                            <div className="flex gap-1.5">
                               {['A', 'B', 'C', 'D'].map(letter => (
                                  <div key={letter} className="w-7 h-7 rounded-full border-2 border-slate-300 flex items-center justify-center text-[9px] font-black text-slate-300">
                                     {letter}
                                  </div>
                               ))}
                            </div>
                         </div>
                      ))}
                   </div>
                </div>

                {/* GABARITO (PAGINA DO PROFESSOR) */}
                {(includeInPrint) && (
                  <div className="mt-20 p-10 bg-amber-50 rounded-[3rem] border-4 border-dashed border-amber-200 break-before-page">
                    <div className="flex justify-between items-center mb-8">
                       <h4 className="text-lg font-black text-amber-800 uppercase italic flex items-center gap-3">
                         <i className="fas fa-check-double"></i> Gabarito de Conferência
                       </h4>
                       <span className="bg-amber-800 text-white px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest">Professor</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {exam.questions.map((q, idx) => (
                        <div key={idx} className="bg-white p-5 rounded-3xl flex flex-col items-center border border-amber-100 shadow-sm">
                          <span className="text-[10px] font-black text-slate-400 uppercase mb-2">Questão {idx+1}</span>
                          <div className="w-12 h-12 bg-red-900 text-amber-500 rounded-2xl flex items-center justify-center text-2xl font-black italic shadow-lg">
                            {['A', 'B', 'C', 'D'][q.correctAnswer]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="no-print mt-10">
                  <button onClick={handleSaveExam} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase text-[12px] tracking-widest hover:bg-black transition-all shadow-2xl flex items-center justify-center gap-4">
                    <i className="fas fa-save"></i> Salvar / Imprimir Prova Completa
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center p-20 space-y-6">
                 <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-100">
                    <i className="fas fa-file-signature text-6xl"></i>
                 </div>
                 <h3 className="text-slate-300 font-black uppercase tracking-[0.3em] text-sm">Pronto para Redigir</h3>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sessão de Correção Mantida */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 no-print">
            <h3 className="text-xl font-black text-red-900 uppercase italic mb-8">Corretor Óptico IA</h3>
            <div className="space-y-6">
              <input type="text" placeholder="Gabarito para conferência (ex: 1A, 2C...)" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold" value={answerKey} onChange={(e) => setAnswerKey(e.target.value)} />
              <div onClick={() => fileInputRef.current?.click()} className="h-80 border-4 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center cursor-pointer hover:border-red-200 transition-all bg-slate-50/50">
                {selectedImage ? <img src={selectedImage} className="w-full h-full object-cover" /> : (
                  <div className="text-center text-slate-300">
                    <i className="fas fa-camera text-5xl mb-4"></i>
                    <p className="font-black uppercase text-[10px] tracking-widest">Enviar Foto da Prova</p>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
              </div>
              <button onClick={handleStartCorrection} disabled={isScanning || !selectedImage} className="w-full py-6 bg-red-800 text-white rounded-[2rem] font-black uppercase shadow-2xl">
                {isScanning ? 'Analisando...' : 'Corrigir Automaticamente'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-center min-h-[500px]">
             {correctionResult ? (
                <div className="p-12 text-center space-y-8 animate-in zoom-in duration-500">
                   <div className="w-48 h-48 rounded-full border-8 border-amber-500/20 flex flex-col items-center justify-center mx-auto bg-red-950 text-amber-500 italic shadow-2xl ring-8 ring-amber-500/5">
                      <span className="text-6xl font-black">{correctionResult.score}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest mt-1">Nota Final</span>
                   </div>
                   <div className="p-8 bg-red-50 rounded-[2.5rem] border-2 border-red-100">
                      <p className="text-sm font-bold text-slate-700 leading-relaxed italic">"{correctionResult.pedagogicalObservation}"</p>
                   </div>
                </div>
             ) : (
                <p className="text-slate-300 font-black uppercase text-[10px] tracking-widest">Aguardando Captura</p>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AcademicView;

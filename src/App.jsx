import { useState, useEffect } from "react";
const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [city, setCity] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Monitoramento de conexão em tempo real
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchData = async () => {
    if (!city || isOffline) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/clima?city=${city}`);
      const result = await res.json();
      
      if (result.error) {
        alert(`Erro: ${result.message}`);
      } else {
        setData(result);
      }
    } catch (err) {
      alert("❌ Erro de conexão ao procurar dados.");
    }
    setLoading(false);
  };

  const sendAlert = async () => {
    if (!city || isOffline) return;

    try {
      const res = await fetch(`${API_URL}/alerta?city=${city}`);
      const result = await res.json();

      if (result.error) {
        alert(`❌ Erro: ${result.message}`);
        return;
      }

      alert("✅ Alerta de SMS enviado com sucesso!");
    } catch (err) {
      alert("❌ Erro de rede ao enviar o alerta.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex flex-col items-center p-4 md:p-8 font-sans">
      
      {/* HEADER RESPONSIVO */}
      <header className="w-full max-w-5xl flex flex-col sm:flex-row justify-between items-center gap-6 mb-8 md:mb-12">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl shadow-lg border-2 border-blue-400 shrink-0">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 12h3L9 3l6 18 3-9h3" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter leading-tight">
              Moyo<span className="text-blue-600">Alert</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">Sistema de Clima e Saúde</p>
          </div>
        </div>
        
        {/* STATUS DINÂMICO */}
        <div className={`flex items-center gap-3 bg-white px-4 py-2 rounded-full border-2 shadow-sm text-[10px] md:text-xs font-bold transition-all ${
          isOffline ? "border-red-200 text-red-500" : "border-slate-200 text-slate-500"
        }`}>
          <span className={`w-2 h-2 rounded-full animate-pulse ${
            isOffline ? "bg-red-500" : "bg-green-500"
          }`}></span>
          {isOffline ? "SISTEMA OFFLINE" : "SISTEMA ONLINE"}
        </div>
      </header>

      {/* BARRA DE BUSCA RESPONSIVA */}
      <section className="w-full max-w-2xl mb-8 md:mb-12">
        <div className={`bg-white p-2 rounded-2xl border-1 shadow-md flex flex-col sm:flex-row items-center gap-2 transition-all ${
          isOffline ? "opacity-60 grayscale pointer-events-none border-red-100" : "focus-within:border-blue-500 border-slate-200"
        }`}>
          <input
            type="text"
            placeholder={isOffline ? "A aguardar conexão..." : "Pesquise por uma cidade..."}
            className="w-full flex-1 p-4 bg-transparent border-none focus:ring-0 text-slate-700 font-semibold"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={isOffline}
          />
          <button
            onClick={fetchData}
            disabled={isOffline}
            className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3.5 rounded-xl hover:bg-blue-700 transition-all font-bold active:scale-95 shrink-0"
          >
            Pesquisar
          </button>
        </div>
      </section>

      {/* DASHBOARD */}
      {data && (
        <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* INFO LOCAL */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border-2 border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col items-center text-center">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border-2 border-slate-100 text-2xl md:text-3xl">
                 📍
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800">{data.city}</h2>
              <div className="w-full h-px bg-slate-100 my-4 md:my-6"></div>
              
              <div className="w-full space-y-3">
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Temp</span>
                  <span className="font-bold text-blue-600 text-base md:text-lg">{data.temperature}°C</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Chuva</span>
                  <span className="font-bold text-slate-700">{data.rain ? "Sim" : "Não"}</span>
                </div>
              </div>
            </div>

            <button
              onClick={sendAlert}
              disabled={isOffline}
              className="w-full bg-white text-red-600 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] font-black border-2 border-red-200 hover:bg-red-600 hover:text-white transition-all shadow-lg active:scale-95 text-sm md:text-base disabled:opacity-50"
            >
              ENVIAR ALERTA POR SMS
            </button>
          </div>

          {/* PAINEL DE ANÁLISE */}
          <div className="md:col-span-2 bg-white rounded-[2rem] md:rounded-[2.5rem] border-2 border-slate-200 shadow-xl overflow-hidden flex flex-col">
            <div className={`px-6 py-4 md:px-8 md:py-6 border-b-2 flex flex-col sm:flex-row justify-between items-center gap-4 ${
              data.risks.includes("NONE") ? "bg-emerald-50 border-emerald-100" : data.risks.length === 1 ? "bg-amber-50 border-amber-100" : "bg-rose-50 border-rose-100"
            }`}>
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Resultados da Análise</span>
               <div className="flex gap-1">
                  {[1, 2, 3].map(i => (
                    <div key={i} className={`h-1.5 w-6 rounded-full ${i <= (data.risks.includes("NONE") ? 1 : data.risks.length === 1 ? 2 : 3) ? (data.risks.includes("NONE") ? "bg-emerald-500" : data.risks.length === 1 ? "bg-amber-500" : "bg-rose-500") : "bg-slate-200"}`}></div>
                  ))}
               </div>
            </div>

            <div className="p-6 md:p-10 flex-1">
              <h3 className={`text-4xl md:text-5xl font-black mb-8 md:mb-10 leading-tight ${
                data.risks.includes("NONE") ? "text-emerald-600" : data.risks.length === 1 ? "text-amber-500" : "text-rose-600"
              }`}>
                {data.risks.includes("NONE") ? "Risco Baixo" : data.risks.length === 1 ? "Risco Médio" : "Risco Alto"}
              </h3>

              <div className="space-y-8 md:space-y-10">
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest underline decoration-slate-200 underline-offset-8">Riscos Possíveis</h4>
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {data.risks.map((r, i) => (
                      <span key={i} className="px-4 py-2 bg-white border-2 border-slate-100 rounded-xl text-xs md:text-sm font-bold text-slate-700 shadow-sm">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-5 md:p-6 rounded-2xl md:rounded-3xl border-2 border-dashed border-slate-200">
                  <h4 className="text-[10px] font-black text-blue-500 uppercase mb-4 tracking-widest">Conselhos Sugeridos</h4>
                  <div className="space-y-3 md:space-y-4">
                    {data.messages.map((m, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-300 mt-2 shrink-0"></div>
                        <p className="text-slate-600 text-xs md:text-sm font-medium leading-relaxed italic">"{m}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* LOADING */}
      {loading && (
        <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl border-2 border-slate-200 shadow-2xl flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-800 font-black text-xs uppercase tracking-widest">A carregar dados...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
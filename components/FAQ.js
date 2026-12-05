"use client";
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "Apa saja yang termasuk dalam paket trip?",
      a: "Setiap paket sudah mencakup transportasi, akomodasi (sesuai kelas), konsumsi, guide profesional, dan tiket masuk destinasi. Detail lengkap tersedia di setiap paket."
    },
    {
      q: "Berapa minimal peserta untuk open trip?",
      a: "Open trip sailing minimal 1 orang (join kapal bersama). Private trip minimal 4 orang. Overland Flores minimal 4 orang."
    },
    {
      q: "Bagaimana cara pembayaran?",
      a: "Pembayaran melalui transfer bank atau e-wallet. DP 50% untuk konfirmasi booking, pelunasan H-7 sebelum keberangkatan."
    },
    {
      q: "Apakah ada asuransi perjalanan?",
      a: "Ya! Semua peserta trip kami dilindungi oleh asuransi perjalanan selama trip berlangsung."
    },
    {
      q: "Bagaimana jika trip dibatalkan karena cuaca?",
      a: "Keamanan peserta adalah prioritas kami. Jika trip dibatalkan karena cuaca ekstrem, kami akan reschedule atau refund penuh sesuai kebijakan."
    },
    {
      q: "Apakah bisa custom itinerary?",
      a: "Tentu! Kami melayani custom trip untuk grup 4 orang ke atas. Hubungi kami via WhatsApp untuk diskusi lebih lanjut."
    }
  ];

  return (
    <section id="faq" className="min-h-screen bg-primary py-10 md:py-12 px-4 md:px-6 relative flex flex-col justify-center">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 md:gap-4 mb-8 md:mb-10 reveal">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-white/10 rounded-xl md:rounded-2xl flex items-center justify-center text-secondary shrink-0">
            <HelpCircle size={20} className="md:w-6 md:h-6" />
          </div>
          <div>
            <span className="text-white/40 font-bold tracking-widest uppercase text-[9px] md:text-[10px] block mb-0.5">Bantuan</span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">Pertanyaan Umum</h2>
          </div>
        </div>

        <div className="space-y-3 md:space-y-4 reveal">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className={`bg-white/5 backdrop-blur-md rounded-[20px] md:rounded-[24px] border transition-all duration-300 ${
                openIndex === idx ? 'border-white/20 shadow-xl shadow-black/5' : 'border-white/5'
              }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
                className="w-full flex items-center justify-between p-4 md:p-6 text-left"
              >
                <span className={`font-bold text-xs md:text-base pr-4 ${openIndex === idx ? 'text-white' : 'text-white/60'}`}>
                  {faq.q}
                </span>
                <ChevronDown 
                  size={18} 
                  className={`text-white/40 transition-transform duration-300 shrink-0 md:w-5 md:h-5 ${openIndex === idx ? 'rotate-180 text-white' : ''}`} 
                />
              </button>
              
              <div className={`overflow-hidden transition-all duration-300 ${openIndex === idx ? 'max-h-48' : 'max-h-0'}`}>
                <div className="p-4 pt-0 md:p-6 md:pt-0 text-white/60 text-[11px] md:text-sm leading-relaxed border-t border-white/5 mt-1 md:mt-0">
                  {faq.a}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[24px] md:rounded-[32px] p-6 md:p-8 text-center mt-8 md:mt-12 mb-12 md:mb-16 relative z-10 reveal">
          <h3 className="text-lg md:text-2xl font-bold text-white mb-1.5 md:mb-2">
            Masih ada pertanyaan?
          </h3>
          <p className="text-white/60 text-[11px] md:text-sm mb-5 md:mb-6">
            Tim kami siap membantu kamu 24/7
          </p>
          <a
            href="https://wa.me/6281234567890" 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-secondary hover:bg-orange-400 text-primary text-[11px] md:text-base font-bold py-2.5 md:py-3 px-6 md:px-8 rounded-[14px] md:rounded-2xl transition-all shadow-lg hover:scale-105 inline-block"
          >
            Chat WhatsApp Sekarang
          </a>
        </div>
      </div>

      {/* Low Wave Divider to Footer */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] translate-y-[1px]">
        <svg 
          className="relative block w-[calc(100%+1.3px)] h-[50px] fill-slate-50 dark:fill-dark" 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none"
        >
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
    </section>

  );
};

export default FAQ;

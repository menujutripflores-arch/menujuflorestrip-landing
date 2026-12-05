"use client";
import {
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
  FaTelegramPlane,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { RiWhatsappFill } from "react-icons/ri";
import { FaThreads } from "react-icons/fa6";

const Footer = () => {
  return (
    <footer className="h-auto bg-slate-50 dark:bg-dark py-8 md:py-10 px-4 md:px-6 border-t border-gray-100 dark:border-white/5 flex flex-col justify-center">
      <div className="max-w-5xl mx-auto text-center">
        {/* Branding */}
        <div className="mb-6 md:mb-8 reveal">
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
            <span className="text-secondary">menuju</span>
            <span className="text-primary dark:text-white">flores.trip</span>
          </h2>
          <p className="text-gray-500 dark:text-white/40 text-[11px] md:text-sm mt-1.5 md:mt-2 max-w-lg mx-auto px-4">
            Mitra perjalanan terpercaya Anda ke Flores dan Komodo sejak 2014.
          </p>
        </div>

        {/* Contact Cards Row 1 */}
        <div className="grid grid-cols-2 md:grid-cols-2 gap-2 md:gap-3 mb-2 md:mb-3 reveal">
          <div className="bg-[#edf3f3] dark:bg-white/5 p-3 md:p-4 rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-4 text-left">
            <div className="w-8 h-8 md:w-10 md:h-10 shrink-0 bg-teal-900 rounded-full flex items-center justify-center text-secondary">
              <RiWhatsappFill size={16} className="md:w-5 md:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[8px] md:text-[10px] text-gray-500 dark:text-white/40 font-medium truncate">
                CS Sinar
              </p>
              <p className="text-[10px] md:text-sm font-bold text-primary dark:text-white truncate">
                +62 8511-1046-001
              </p>
            </div>
          </div>
          <div className="bg-[#edf3f3] dark:bg-white/5 p-3 md:p-4 rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-4 text-left">
            <div className="w-8 h-8 md:w-10 md:h-10 shrink-0 bg-teal-900 rounded-full flex items-center justify-center text-secondary">
              <RiWhatsappFill size={16} className="md:w-5 md:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[8px] md:text-[10px] text-gray-500 dark:text-white/40 font-medium truncate">
                CS Meni
              </p>
              <p className="text-[10px] md:text-sm font-bold text-primary dark:text-white truncate">
                +62 8585-7759-404
              </p>
            </div>
          </div>
        </div>

        {/* Contact Cards Row 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 mb-8 md:mb-10 reveal">
          <div className="bg-[#edf3f3] dark:bg-white/5 p-3 md:p-4 rounded-xl md:rounded-2xl flex items-center gap-3 md:gap-4 text-left">
            <div className="w-8 h-8 md:w-10 md:h-10 shrink-0 bg-teal-900 rounded-full flex items-center justify-center text-secondary">
              <FaMapMarkerAlt size={14} className="md:w-[18px] md:h-[18px]" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] md:text-[10px] text-gray-500 dark:text-white/40 font-medium truncate">
                Alamat
              </p>
              <p className="text-[11px] md:text-xs font-bold text-primary dark:text-white leading-tight">
                Jl. Soekarno-Hatta No. 12, Labuan Bajo, NTT
              </p>
            </div>
          </div>
          <div className="bg-[#edf3f3] dark:bg-white/5 p-3 md:p-4 rounded-xl md:rounded-2xl flex items-center gap-3 md:gap-4 text-left">
            <div className="w-8 h-8 md:w-10 md:h-10 shrink-0 bg-teal-900 rounded-full flex items-center justify-center text-secondary">
              <MdEmail size={16} className="md:w-5 md:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] md:text-[10px] text-gray-500 dark:text-white/40 font-medium truncate">
                Email
              </p>
              <p className="text-xs md:text-sm font-bold text-primary dark:text-white truncate">
                menujuflorestrip@gmail.com
              </p>
            </div>
          </div>
        </div>

        {/* Social Icons */}
        <div className="flex justify-center gap-2 md:gap-3 mb-8 md:mb-10 reveal">
          <a
            href="#"
            className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center text-white shadow-md transition-transform hover:scale-110"
          >
            <FaInstagram size={14} className="md:w-[18px] md:h-[18px]" />
          </a>
          <a
            href="#"
            className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-black flex items-center justify-center text-white shadow-md transition-transform hover:scale-110"
          >
            <FaTiktok size={14} className="md:w-[18px] md:h-[18px]" />
          </a>
          <a
            href="#"
            className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-green-500 flex items-center justify-center text-white shadow-md transition-transform hover:scale-110"
          >
            <FaWhatsapp size={16} className="md:w-5 md:h-5" />
          </a>
          <a
            href="#"
            className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-black flex items-center justify-center text-white shadow-md transition-transform hover:scale-110 border border-gray-800"
          >
            <FaThreads size={14} className="md:w-[18px] md:h-[18px]" />
          </a>

        </div>

        {/* Copyright */}
        <div className="text-gray-400 dark:text-white/20 text-[9px] md:text-xs space-y-1 reveal">
          <p>© 2026 Menujuflores.trip — All rights reserved.</p>
          <p>Terdaftar dan beroperasi di Labuan Bajo, Nusa Tenggara Timur</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const WhatsAppButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;

    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (pathname === "/" && sessionStorage.getItem("scrollToCalendar") === "true") {
      sessionStorage.removeItem("scrollToCalendar");
      setTimeout(() => {
        const element = document.getElementById("kem-bumi-jati-calendar");
        if (element) {
          const offset = 50;
          const elementPosition = element.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({
            top: elementPosition - offset,
            behavior: "smooth",
          });
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent("kbj:open-calendar"));
          }, 600);
        }
      }, 300);
    }
  }, [pathname]);

  const scrollToCalendar = () => {
    const element = document.getElementById("kem-bumi-jati-calendar");

    if (element) {
      const offset = 50;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        top: elementPosition - offset,
        behavior: "smooth",
      });
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("kbj:open-calendar"));
      }, 600);
    } else {
      sessionStorage.setItem("scrollToCalendar", "true");
      router.push("/");
    }
  };

  const whatsappUrl =
    "https://wa.me/+60162294114?text=Hi%20Kem%20Bumi%20Jati%2C%20saya%20ingin%20mendapatkan%20maklumat%20mengenai%20pakej%20program%20anda.";

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    window.gtag?.("event", "whatsapp_dialog_open", {
      page_path: window.location.pathname,
      button_location: "floating_button",
    });

    setIsOpen(true);
  };

  const confirmRedirect = () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", "whatsapp_click", {
        page_path: window.location.pathname,
        button_location: "floating_button",
        debug_mode: true,
      });
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setIsOpen(false);
  };

  return (
    <>
      <div
        className={cn(
          "fixed bottom-6 left-0 right-0 z-50 pointer-events-none",
          isHome && [
            "transition-all duration-300 ease-in-out",
            scrolled ? "opacity-100 translate-y-0 visible" : "opacity-0 translate-y-5 invisible",
          ]
        )}>
        <div className="max-w-7xl mx-auto px-6 flex justify-end items-center">
          <div className="p-1.5 rounded-full dark:border-neutral-800 bg-white border dark:!bg-white shadow-lg flex gap-3 items-center pointer-events-auto">
            <a
              href={whatsappUrl}
              onClick={handleWhatsAppClick}
              target="_blank"
              rel="noopener noreferrer"
              className="group pointer-events-auto flex items-center h-12 bg-[#25D366] text-white rounded-full shadow-2xl hover:shadow-2xl transition-all duration-300 ease-in-out px-3.5 hover:px-5"
              aria-label="Hubungi Kami melalui WhatsApp">
              <div className="flex items-center justify-center">
                <WhatsAppIcon className="h-5 w-5" />
              </div>

              <span className="max-w-0 overflow-hidden whitespace-nowrap font-bold text-sm transition-all duration-300 group-hover:max-w-xs group-hover:ml-3">
                Hubungi Kami
              </span>
            </a>
            <button
              onClick={scrollToCalendar}
              className="pointer-events-auto bg-primary dark:!bg-secondary dark:text-white hover:cursor-pointer text-sm dark:bg-neutral-800/90 backdrop-blur px-4 py-3 rounded-full text-neutral-800 shadow-lg border border-neutral-200 hover:bg-neutral-100 transition-all">
              Lihat Tarikh
            </button>
          </div>
        </div>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-neutral-900 border-none rounded-2xl shadow-2xl overflow-hidden p-0">
          <div className="bg-[#25D366] p-8 flex justify-center items-center relative overflow-hidden">
            <div className="absolute inset-0 rounded-full scale-150 translate-y-1/2" />
            <WhatsAppIcon className="h-16 w-16 text-white drop-shadow-lg" />
          </div>

          <div className="py-2 px-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center text-neutral-800 dark:text-white">
                Hubungi Kami di WhatsApp
              </DialogTitle>
              <DialogDescription className="text-center text-neutral-600 dark:text-neutral-400 mt-3 text-base">
                Anda akan dialihkan ke aplikasi WhatsApp untuk berhubung dengan wakil rasmi Kem Bumi Jati.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-8 flex flex-col gap-3">
              <Button
                onClick={confirmRedirect}
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold h-14 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-lg shadow-green-200 dark:shadow-none">
                Ya, Teruskan <ExternalLink className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="w-full h-12 rounded-xl text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 font-medium">
                Nanti Dulu
              </Button>
            </div>
          </div>

          <div className="bg-neutral-50 dark:bg-neutral-800/50 py-4 px-6 text-center border-t border-neutral-100 dark:border-neutral-800">
            <p className="text-[10px] text-neutral-400 uppercase tracking-[0.2em] font-bold">KEM BUMI JATI • OFFICIAL WHATSAPP</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default WhatsAppButton;

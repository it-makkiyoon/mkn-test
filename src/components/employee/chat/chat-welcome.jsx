"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { motion } from "framer-motion";
import ChatGreeting from "@/components/employee/chat/chat-greeting";
import {
  Mail,
  BookOpen,
  ContactRound,
  Headset,
  BarChart3,
  FileText,
  FileType2,
  BriefcaseBusiness,
} from "lucide-react";



export default function ChatWelcome() {
const [emblaRef] = useEmblaCarousel(
  {
    loop: true,
    align: "start",
    direction: "rtl",
    dragFree: false,
    slidesToScroll: 1,
  },
  [
    Autoplay({
      delay: 3000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  ],
);

  const cards = [
    {
      icon: Mail,
      title: "مراسلات بريدية أسرع",
      description:
        "يساعدك في صياغة رسائل البريد الإلكتروني ومراسلة زملائك بسرعة ووضوح.",
      comingSoon: false,
      cardClass:
        "  bg-gradient-to-br from-sky-50 to-white dark:border-sky-500/20 dark:from-sky-500/10 dark:to-background",
      iconClass: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
    },
    {
      icon: BookOpen,
      title: "مرجع داخلي ذكي",
      description:
        "يمكنك الاستفسار عن أي لائحة داخلية أو نظام أو مرجع معتمد داخل الشركة.",
      comingSoon: false,
      cardClass:
        "border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-white dark:border-emerald-500/20 dark:from-emerald-500/10 dark:to-background",
      iconClass:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    },
    {
      icon: ContactRound,
      title: "دليل تواصل الموظفين",
      description:
        "يمكنك معرفة البريد، التحويلة، الواتساب، وبيانات التواصل الداخلية للموظفين.",
      comingSoon: false,
      cardClass:
        "border-violet-200/70 bg-gradient-to-br from-violet-50 to-white dark:border-violet-500/20 dark:from-violet-500/10 dark:to-background",
      iconClass: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    },
    {
      icon: Headset,
      title: "طلب دعم فني",
      description: "إمكانية طلب الدعم الفني مباشرة عبر الدردشة بسهولة وسرعة.",
      comingSoon: true,
      cardClass:
        "border-amber-200/70 bg-gradient-to-br from-amber-50 to-white dark:border-amber-500/20 dark:from-amber-500/10 dark:to-background",
      iconClass: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    },
    {
      icon: BarChart3,
      title: "تحليل البيانات والمؤشرات",
      description: "تحليل البيانات ومؤشرات الأداء بشكل أوضح وأسرع.",
      comingSoon: true,
      cardClass:
        "border-rose-200/70 bg-gradient-to-br from-rose-50 to-white dark:border-rose-500/20 dark:from-rose-500/10 dark:to-background",
      iconClass: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
    },
    {
      icon: FileText,
      title: "تلخيص ومعالجة المحتوى",
      description: "تلخيص المذكرات ومعالجة المحتوى وصياغته بشكل أكثر كفاءة.",
      comingSoon: true,
      cardClass:
        "border-cyan-200/70 bg-gradient-to-br from-cyan-50 to-white dark:border-cyan-500/20 dark:from-cyan-500/10 dark:to-background",
      iconClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300",
    },
    {
      icon: FileType2,
      title: "تحويل PDF إلى Word",
      description: "تحويل ملفات PDF إلى صيغة Word بسهولة وسرعة.",
      comingSoon: true,
      cardClass:
        "border-fuchsia-200/70 bg-gradient-to-br from-fuchsia-50 to-white dark:border-fuchsia-500/20 dark:from-fuchsia-500/10 dark:to-background",
      iconClass: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300",
    },
    {
      icon: BriefcaseBusiness,
      title: "طلب خدمات عامة أودو",
      description: "إمكانية طلب خدمات عامة مرتبطة بأودو عبر الدردشة.",
      comingSoon: true,
      cardClass:
        "border-orange-200/70 bg-gradient-to-br from-orange-50 to-white dark:border-orange-500/20 dark:from-orange-500/10 dark:to-background",
      iconClass: "bg-orange-500/10 text-orange-600 dark:text-orange-300",
    },
  ];

  return (
    <div className="flex flex-col items-center max-w-full mx-auto w-fit">
      <div className="mb-10 text-center">
<motion.div
  initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(4px)" }}
  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
  transition={{ duration: 0.7, ease: "easeOut" }}
  className="relative mx-auto mb-4 overflow-hidden w-fit "
>
  <Image
    src="/images/mkn_ai_logo.svg"
    alt="Makkiyoon AI Logo"
    width={240}
    height={80}
    priority
    className="h-auto w-60"
  />

  <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/70 to-transparent logo-shine" />
</motion.div>
<ChatGreeting />
<motion.h1
  initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
  transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
  className="mb-3 text-3xl font-bold tracking-tight text-[#095741] dark:text-foreground sm:text-4xl"
>
  المساعد الذكي بشركة مكيون
</motion.h1>
      </div>

      <div className="relative w-full max-w-[1020px]">
        <div className="absolute inset-y-0 right-0 z-10 pointer-events-none w-14 " />
        <div className="absolute inset-y-0 left-0 z-10 pointer-events-none w-14 " />

        <div className="py-5 overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="min-w-0 px-3 shrink-0 basis-full md:basis-1/2 lg:basis-1/3"
                >
                  <div
                    className={`h-full rounded-3xl   p-5 text-center shadow-lg transition-transform duration-300 hover:-translate-y-1 ${card.cardClass}`}
                  >
                    <div
                      className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${card.iconClass}`}
                    >
                      <Icon className="w-8 h-8" strokeWidth={0.8} />
                    </div>

                    <div className="flex items-center justify-center gap-2 mb-2">
                      <h3 className="font-semibold">{card.title}</h3>

                      {card.comingSoon ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                          قريبًا
                        </span>
                      ) : null}
                    </div>

                    <p className="mx-auto max-w-[250px] text-sm leading-6 text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>


      <style jsx>{`
      .logo-shine {
        animation: logoShine 4.5s ease-in-out infinite;
      }

      @keyframes logoShine {
        0% {
          transform: translateX(-220%) skewX(-20deg);
          opacity: 0;
        }
        8% {
          opacity: 0.15;
        }
        18% {
          opacity: 0.85;
        }
        30% {
          transform: translateX(420%) skewX(-20deg);
          opacity: 0;
        }
        100% {
          transform: translateX(420%) skewX(-20deg);
          opacity: 0;
        }
      }
    `}</style>
    </div>
  );
}
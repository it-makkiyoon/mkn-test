"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/auth-context";

const MORNING_TEMPLATES = [
  "🌤️ صباح الخير {name}، جاهز لمساعدتك اليوم.",
  "☀️ أسعد الله صباحك {name}، كيف أقدر أخدمك اليوم؟",
  "🌿 صباحك جميل {name}، أنا هنا لمساعدتك في أي وقت.",
  "✨ هلا {name}، صباحك خير وبركة.",
  "🚀 صباح النشاط {name}، خلّنا نبدأ يومنا بذكاء.",
  "🤍 صباح الورد {name}، وش نبدأ فيه اليوم؟",
  "💼 صباح العمل الجميل {name}، أنا حاضر لأي استفسار.",
  "📌 صباحك ترتيب وإنجاز {name}، كيف أساعدك؟",
  "🌞 صباح النور {name}، جاهز نخلي يومك أسهل.",
  "🧠 صباح الذكاء والإنجاز {name}، اطلب اللي تحتاجه.",
  "📖 صباح الخير {name}، هل تبحث عن معلومة أو إجراء؟",
  "🔎 صباحك سعيد {name}، خلّني أوفّر عليك وقت البحث.",
  "💚 صباح الخير {name}، أنا معك خطوة بخطوة.",
  "🏢 صباح جميل {name}، أهلاً بك في مساعد مكيون الذكي.",
  "📬 صباح النور {name}، أقدر أساعدك في البريد أو الأنظمة أو الدليل الداخلي.",
  "🪄 صباحك رائع {name}، ماذا تريد أن ننجز اليوم؟",
  "🌸 صباح الخير {name}، يسعدني أكون مساعدك اليوم.",
  "🧾 صباح الإنجاز {name}، جاهز للمعلومات والمهام.",
  "📊 صباح الحيوية {name}، هل نبدأ بمعلومة أو طلب؟",
  "🙌 صباح الخير {name}، أنا هنا لتسهيل يومك.",
];

const EVENING_TEMPLATES = [
  "🌙 مساء الخير {name}، أنا هنا لمساعدتك.",
  "✨ مساؤك جميل {name}، كيف أقدر أخدمك الليلة؟",
  "🌃 أسعد الله مساءك {name}، جاهز لأي استفسار.",
  "🤍 هلا {name}، مساء هادئ ومثمر.",
  "💼 مساء النور {name}، خلّنا ننجز بسرعة ووضوح.",
  "🫶 مساء الراحة والإنجاز {name}، وش تحتاج الآن؟",
  "📌 مساء الخير {name}، أنا حاضر للمعلومات والمهام.",
  "🌌 مساء جميل {name}، هل أساعدك في شيء الآن؟",
  "🔎 مساء النور {name}، خلّني أختصر عليك وقت البحث.",
  "📖 مساء الخير {name}، أقدر أساعدك في اللوائح والأنظمة والمراجع.",
  "🏢 مساء الخير {name}، أهلاً بك في مساعد مكيون الذكي.",
  "📬 مساء هادئ {name}، هل تحتاج مساعدة في البريد أو التواصل الداخلي؟",
  "🧠 مساء الذكاء والسرعة {name}، جاهز لأي سؤال.",
  "🌟 مساءك لطيف {name}، خلّنا ننجز المطلوب بسهولة.",
  "🪄 مساء الخير {name}، ماذا تريد أن ننجز الليلة؟",
  "💚 مساء النور {name}، أنا هنا لتسهيل مهامك.",
  "📊 مساء الإنجاز {name}، هل نبدأ بطلب أو استفسار؟",
  "🧾 مساء الخير {name}، أقدر أساعدك بالمعلومات والإجراءات.",
  "🙌 مساء جميل {name}، أنا معك في أي وقت.",
  "🌠 مساء الخير {name}، جاهز أخدمك بكل سرعة ووضوح.",
];

function pickRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getPeriodText(hour24) {
  return hour24 < 12 ? "☀️ تحية صباحية" : "🌙 تحية مسائية";
}

export default function ChatGreeting() {
  const { user } = useAuth();
  const displayName = (user?.full_name || user?.name || "أهلاً بك")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");

const [eyebrowText, setEyebrowText] = useState("");
const [greetingText, setGreetingText] = useState("");
const [typedText, setTypedText] = useState("");
const [isReady, setIsReady] = useState(false);
const [isMounted, setIsMounted] = useState(false);

useEffect(() => {
  setIsMounted(true);

  const nowInRiyadh = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Riyadh" }),
  );

  const hour = nowInRiyadh.getHours();
  const templates = hour < 12 ? MORNING_TEMPLATES : EVENING_TEMPLATES;
  const template = pickRandomItem(templates);

  setEyebrowText(getPeriodText(hour));
  setGreetingText(template.replace("{name}", displayName));
  setTypedText("");
  setIsReady(false);
}, [displayName]);

  useEffect(() => {
    if (!isMounted || !greetingText) return;

    let currentIndex = 0;

    const intervalId = window.setInterval(() => {
      currentIndex += 1;
      setTypedText(greetingText.slice(0, currentIndex));

      if (currentIndex >= greetingText.length) {
        window.clearInterval(intervalId);
        setIsReady(true);
      }
    }, 42);

    return () => window.clearInterval(intervalId);
  }, [greetingText]);

  return (
    <div className="mb-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mb-2 text-sm font-medium text-[#0b7a5c] dark:text-emerald-300"
      >
        {isMounted ? eyebrowText : "\u00A0"}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.08 }}
        className="mx-auto min-h-[40px] max-w-[720px] px-4 text-lg font-medium leading-8 text-foreground/90 sm:text-xl"
      >
        <span>{isMounted ? typedText : ""}</span>
        <span
          className={`mr-1 inline-block h-[1.1em] w-[2px] translate-y-1 rounded-full bg-[#095741] dark:bg-emerald-300 ${
            isReady ? "animate-pulse" : ""
          }`}
        />
      </motion.div>
    </div>
  );
}
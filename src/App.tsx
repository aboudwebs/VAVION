import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import VavionLogo from "./components/VavionLogo";
import useEmblaCarousel from "embla-carousel-react";
import { useCarouselButtons, PrevButton, NextButton } from "./components/ui/carousel-button";
import { useCarouselIndicator, CarouselIndicator } from "./components/ui/carousel-indicator";

type IconName =
  | "arrow"
  | "code"
  | "mobile"
  | "cart"
  | "layers"
  | "pen"
  | "spark"
  | "check"
  | "menu"
  | "close"
  | "whatsapp";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    code: <><path d="m8 9-4 3 4 3" /><path d="m16 9 4 3-4 3" /><path d="m14 5-4 14" /></>,
    mobile: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M10.5 5h3" /><path d="M11.5 18.5h1" /></>,
    cart: <><path d="M3 4h2l2.4 10.3a2 2 0 0 0 2 1.5h7.8a2 2 0 0 0 2-1.6L20.5 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
    layers: <><path d="m12 3-9 5 9 5 9-5-9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></>,
    pen: <><path d="m12 19 7-7 2 2-7 7H12v-2Z" /><path d="m18 13-7-7-7 7" /><path d="M7 10v8h5" /></>,
    spark: <><path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" /><path d="m19 17 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
    whatsapp: <><path d="M20 11.6a8 8 0 0 1-11.8 7l-4.2 1 1.1-4A8 8 0 1 1 20 11.6Z" /><path d="M8.3 8.2c.4 3 2.2 4.8 5.4 5.6" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const services: { icon: IconName; number: string; title: string; text: string }[] = [
  { icon: "code", number: "01", title: "تطوير المواقع", text: "مواقع سريعة، مرنة، ومصممة لتحويل الزوار إلى عملاء حقيقيين." },
  { icon: "mobile", number: "02", title: "تطبيقات الهواتف", text: "تطبيقات iOS وAndroid بتجربة استخدام سلسة وأداء موثوق." },
  { icon: "cart", number: "03", title: "المتاجر الإلكترونية", text: "تجارب تسوق متكاملة تدعم النمو وتبني ولاء العملاء." },
  { icon: "layers", number: "04", title: "الأنظمة المخصصة", text: "حلول برمجية تُبنى حول احتياجات عملك وتتكامل مع أدواتك." },
  { icon: "pen", number: "05", title: "تصميم UI/UX", text: "واجهات مدروسة تجمع بين وضوح الاستخدام والتميز البصري." },
  { icon: "spark", number: "06", title: "الذكاء الاصطناعي", text: "أتمتة ذكية ترفع الكفاءة وتحوّل البيانات إلى قرارات أسرع." },
];

const workflow = [
  ["01", "الاستكشاف", "نفهم أهدافك، جمهورك، والسوق الذي تنافس فيه."],
  ["02", "التخطيط", "نحوّل الرؤية إلى خريطة واضحة ومراحل قابلة للقياس."],
  ["03", "التصميم", "نصنع تجربة بصرية متكاملة ونختبر كل تفاصيلها."],
  ["04", "التطوير", "نبني المنتج بتقنيات حديثة ومعايير أداء عالية."],
  ["05", "الإطلاق", "نختبر، نطلق، ونواصل التحسين بالبيانات الفعلية."],
];

function MetricCounter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const [isCounting, setIsCounting] = useState(true);

  useEffect(() => {
    const finalValue = Math.max(0, value);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setCount(finalValue);
      setIsCounting(false);
      return;
    }

    let frame = 0;
    let startTime = 0;
    const duration = 1000;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(finalValue * eased));
      if (progress < 1) {
        frame = window.requestAnimationFrame(animate);
      } else {
        setCount(finalValue);
        setIsCounting(false);
      }
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);

  return <strong className={isCounting ? "hero__metric-value hero__metric-value--counting" : "hero__metric-value"} aria-label={`${prefix}${value}${suffix}`} aria-live="off">{prefix}{count}{suffix}</strong>;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#home" className={`brand ${compact ? "brand--compact" : ""}`} aria-label="VAVION DEVELOPMENT">
      <img src="/assets/vavion-development.png" alt="VAVION DEVELOPMENT" />
    </a>
  );
}

const portfolioProjects = [
  { name: "Veltrion Motors", category: "سيارات", description: "منصة عصرية وفاخرة لعالم السيارات", url: "https://veltrion-motors.onrender.com/", preview: "https://image.thum.io/get/width/1100/noanimate/wait/5/https://veltrion-motors.onrender.com/" },
  { name: "R3 Car", category: "سيارات", description: "واجهة عصرية لعروض السيارات", url: "https://r3-car-a4n2.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://r3-car-a4n2.onrender.com/" },
  { name: "LIVORA", category: "أثاث", description: "معرض أثاث بتجربة رقمية راقية", url: "https://livora-7u3a.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://livora-7u3a.onrender.com/" },
  { name: "Titan Motors", category: "سيارات", description: "منصة متخصصة بعالم السيارات", url: "https://titan-motors.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://titan-motors.onrender.com" },
  { name: "Zadona", category: "موقع إلكتروني", description: "موقع إلكتروني بهوية عصرية", url: "https://zadona-syr.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://zadona-syr.onrender.com" },
  { name: "Pianno Home", category: "منزل وأثاث", description: "تجربة تسوق للأثاث والمنزل", url: "https://pianno-home.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://pianno-home.onrender.com" },
];

const portfolioEnglish: Record<string, string> = {
  "سيارات": "Automotive",
  "منصة عصرية وفاخرة لعالم السيارات": "A modern, premium automotive platform",
  "واجهة عصرية لعروض السيارات": "A modern vehicle showcase",
  "أثاث": "Furniture",
  "معرض أثاث بتجربة رقمية راقية": "A refined digital furniture showroom",
  "منصة متخصصة بعالم السيارات": "A platform dedicated to the automotive world",
  "موقع إلكتروني": "Website",
  "موقع إلكتروني بهوية عصرية": "A website with a modern identity",
  "كهربائيات": "Electrical Services",
  "حلول وخدمات كهربائية": "Electrical solutions and services",
  "منزل وأثاث": "Home & Furniture",
  "تجربة تسوق للأثاث والمنزل": "A home and furniture shopping experience",
};

const projectTypeEnglish: Record<string, string> = {
  "موقع إلكتروني": "Website",
  "تطبيق هاتف": "Mobile App",
  "متجر إلكتروني": "Online Store",
  "نظام مخصص": "Custom System",
  "خدمة أخرى": "Other Service",
};


const languageMap: Record<string, string> = {
"التنقل الرئيسي": "Main navigation",
"من نحن": "About Us",
"خدماتنا": "Services",
"أعمالنا": "Our Work",
"منهجيتنا": "Our Process",
"تواصل معنا": "Contact",
"ابدأ مشروعك": "Start a Project",
"نطوّر ما هو أبعد من المتوقع": "We build beyond expectations",
"نحوّل الأفكار إلى تجارب رقمية": "We turn ideas into digital experiences",
"تصنع الفرق.": "that make a difference.",
"نبني منتجات رقمية جريئة تجمع بين الاستراتيجية، التصميم، والتقنية لتمنح علامتك مساحة أكبر للنمو.": "We build bold digital products that combine strategy, design, and technology to help your brand grow.",
"اكتشف أعمالنا": "Explore Our Work",
"اكتشف المزيد": "Scroll to explore",
"مشروعاً رقمياً": "Digital projects",
"قطاعاً مختلفاً": "Industries served",
"رضا العملاء": "Client satisfaction",
"نصنع التقنية التي تدفع": "We create technology that moves",
"الأعمال للأمام.": "business forward.",
"VAVION DEVELOPMENT هو الذراع التقني لشركة VAVION GROUP، حيث ندمج التفكير الاستراتيجي مع الحِرفية الرقمية لبناء منتجات لا تكتفي بالعمل، بل تترك أثراً.": "VAVION DEVELOPMENT is the technology arm of VAVION GROUP. We combine strategic thinking and digital craftsmanship to build products that do more than work — they make an impact.",
"نبدأ دائماً من الهدف، ونختار التقنية التي تخدمه. نؤمن أن أفضل الحلول هي التي تبدو بسيطة للمستخدم، مهما كان ما خلفها متقدماً.": "We start with the goal and choose the technology that serves it. The best solutions feel simple to users, no matter how advanced they are behind the scenes.",
"اكتشف خبراتنا": "Discover Our Expertise",
"ما نقدّمه": "What We Do",
"حلول رقمية متكاملة.": "Complete digital solutions.",
"من الفكرة إلى الإطلاق.": "From concept to launch.",
"فريق متعدد الخبرات يعمل كوحدة واحدة لتحويل التحديات المعقدة إلى تجارب واضحة وفعّالة.": "A multidisciplinary team turning complex challenges into clear, effective experiences.",
"تطوير المواقع": "Web Development",
"مواقع سريعة، مرنة، ومصممة لتحويل الزوار إلى عملاء حقيقيين.": "Fast, flexible websites designed to turn visitors into real customers.",
"تطبيقات الهواتف": "Mobile Applications",
"تطبيقات iOS وAndroid بتجربة استخدام سلسة وأداء موثوق.": "iOS and Android apps with seamless experiences and reliable performance.",
"المتاجر الإلكترونية": "E-commerce Stores",
"تجارب تسوق متكاملة تدعم النمو وتبني ولاء العملاء.": "Complete shopping experiences that drive growth and customer loyalty.",
"الأنظمة المخصصة": "Custom Systems",
"حلول برمجية تُبنى حول احتياجات عملك وتتكامل مع أدواتك.": "Software solutions built around your business needs and integrated with your tools.",
"تصميم UI/UX": "UI/UX Design",
"واجهات مدروسة تجمع بين وضوح الاستخدام والتميز البصري.": "Thoughtful interfaces combining usability and visual distinction.",
"الذكاء الاصطناعي": "Artificial Intelligence",
"أتمتة ذكية ترفع الكفاءة وتحوّل البيانات إلى قرارات أسرع.": "Smart automation that boosts efficiency and turns data into faster decisions.",
"أعمال مختارة": "Selected Work",
"مشاريع": "Projects",
"من أعمالنا.": "from our portfolio.",
"مجموعة من المواقع والمنصات التي صممناها وطوّرناها، لكل مشروع هويته وتجربته الخاصة.": "A selection of websites and platforms we've designed and developed, each with its own identity and experience.",
"سيارات": "Automotive",
"منصة عصرية وفاخرة لعالم السيارات": "A modern, premium automotive platform",
"واجهة عصرية لعروض السيارات": "A modern showcase for vehicles",
"أثاث": "Furniture",
"معرض أثاث بتجربة رقمية راقية": "A refined digital furniture showroom",
"منصة متخصصة بعالم السيارات": "A platform dedicated to the automotive world",
"موقع إلكتروني": "Website",
"موقع إلكتروني بهوية عصرية": "A website with a modern identity",
"كهربائيات": "Electrical",
"حلول وخدمات كهربائية": "Electrical solutions and services",
"منزل وأثاث": "Home & Furniture",
"تجربة تسوق للأثاث والمنزل": "A shopping experience for home and furniture",
"لماذا VAVION": "Why VAVION",
"شريك تقني يفكّر": "A technology partner that thinks",
"بعقلية عملك.": "like your business.",
"لا نسلّم مشروعاً فقط، بل نبني شراكة مستمرة هدفها تحقيق قيمة حقيقية وقابلة للتوسع.": "We don't just deliver projects. We build lasting partnerships focused on real, scalable value.",
"دقة في التفاصيل": "Attention to Detail",
"من أصغر حركة إلى أكبر قرار تقني، لا نترك شيئاً للصدفة.": "From the smallest interaction to the biggest technical decision, nothing is left to chance.",
"وضوح كامل": "Complete Transparency",
"تواصل مستمر، مراحل واضحة، وقرارات مبنية على بيانات.": "Ongoing communication, clear milestones, and data-driven decisions.",
"جودة بلا مساومة": "Uncompromising Quality",
"معايير عالية في التصميم، الكود، الأداء، والأمان.": "High standards in design, code, performance, and security.",
"ابتكار له هدف": "Purposeful Innovation",
"نستخدم الجديد حين يصنع فرقاً، لا لمجرد أنه جديد.": "We use new technology when it makes a difference, not just because it's new.",
"كيف نعمل": "How We Work",
"مسار واضح.": "A clear process.",
"نتائج استثنائية.": "Exceptional results.",
"منهجية مرنة تُبقيك قريباً من كل قرار، وتضمن أن يصل المنتج إلى السوق بأفضل صورة.": "A flexible process that keeps you involved in every decision and gets your product to market in its best form.",
"الاستكشاف": "Discovery",
"نفهم أهدافك، جمهورك، والسوق الذي تنافس فيه.": "We understand your goals, audience, and competitive market.",
"التخطيط": "Planning",
"نحوّل الرؤية إلى خريطة واضحة ومراحل قابلة للقياس.": "We turn the vision into a clear roadmap with measurable milestones.",
"التصميم": "Design",
"نصنع تجربة بصرية متكاملة ونختبر كل تفاصيلها.": "We craft a complete visual experience and test every detail.",
"التطوير": "Development",
"نبني المنتج بتقنيات حديثة ومعايير أداء عالية.": "We build with modern technologies and high performance standards.",
"الإطلاق": "Launch",
"نختبر، نطلق، ونواصل التحسين بالبيانات الفعلية.": "We test, launch, and keep improving with real-world data.",
"تقنيات نثق بها لبناء منتجات قوية وقابلة للتوسع": "Technologies we trust to build powerful, scalable products",
"لنبدأ": "Let's Begin",
"مشروعك القادم": "Your next project",
"يبدأ": "starts",
"بفكرة.": "with an idea.",
"شاركنا ما تفكر فيه، وسنعود إليك خلال يوم عمل واحد لنبحث معاً كيف نحوّله إلى منتج استثنائي.": "Tell us what you have in mind. We'll get back to you within one business day to explore how to turn it into an exceptional product.",
"تواصل مباشرة عبر WhatsApp": "Contact us directly on WhatsApp",
"الاسم الكامل": "Full Name",
"اكتب اسمك": "Enter your name",
"البريد الإلكتروني": "Email Address",
"رقم الهاتف": "Phone Number",
"نوع المشروع": "Project Type",
"اختر نوع المشروع": "Select a project type",
"تطبيق هاتف": "Mobile App",
"متجر إلكتروني": "Online Store",
"نظام مخصص": "Custom System",
"خدمة أخرى": "Other Service",
"حدثنا عن فكرتك": "Tell us about your idea",
"ما الذي ترغب في بنائه؟": "What would you like to build?",
"تم استلام رسالتك": "Your request has been received",
"إرسال الطلب": "Send Request",
"نبني تجارب رقمية ترفع سقف الممكن.": "We build digital experiences that push boundaries.",
"روابط سريعة": "Quick Links",
"فروعنا": "Our Locations",
"الرياض، السعودية": "Riyadh, Saudi Arabia",
"المدينة المنورة، السعودية": "Al Madinah, Saudi Arabia",
"هولندا": "Netherlands",
"سوريا": "Syria",
"جميع الحقوق محفوظة.": "All rights reserved.",
"قسم البرمجة والتطوير الرقمي التابع لشركة VAVION": "The software and digital development division of VAVION",
"العودة للأعلى": "Back to top",
"اطلب خدمة": "Request service",
  "هو الذراع التقني لشركة VAVION، حيث ندمج التفكير الاستراتيجي مع الحِرفية الرقمية لبناء منتجات لا تكتفي بالعمل، بل تترك أثراً.": "is the technology arm of VAVION. We combine strategic thinking and digital craftsmanship to build products that do more than work — they make an impact.",
  "مشروع /": "PROJECT /",
  "معاينة موقع": "Preview website",
  "لمحة سريعة عن المشروع": "Project overview",
  "استكشف الموقع": "Explore website",
  "تصميم متجاوب": "Responsive design",
  "تجربة استخدام عصرية": "Modern user experience",
"المملكة العربية السعودية، جدة": "Jeddah, Saudi Arabia",
"المملكة العربية السعودية، المدينة المنورة": "Al Madinah, Saudi Arabia",
"هولندا، أمستردام": "Amsterdam, Netherlands",
"سوريا، دمشق": "Damascus, Syria",
"فتح القائمة": "Open menu",
"إغلاق القائمة": "Close menu"
};
export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [sent, setSent] = useState(false);
  const [isEnglish, setIsEnglish] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [projectError, setProjectError] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    loop: true,
    direction: "rtl",
    slidesToScroll: 1,
    duration: 38,
  });
  const { selectedIndex: activeProject, scrollSnaps, onDotButtonClick } = useCarouselIndicator(emblaApi);
  const { prevBtnDisabled, nextBtnDisabled, onPrevButtonClick, onNextButtonClick } = useCarouselButtons(emblaApi);


  const originalTextNodes = useRef(new WeakMap<Text, string>());
  const originalAttributes = useRef(new WeakMap<HTMLElement, Map<string, string>>());
  
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".site-shell");
    if (!root) return;
  
    const direction = isEnglish ? "ltr" : "rtl";
    root.setAttribute("dir", direction);
    document.documentElement.lang = isEnglish ? "en" : "ar";
    document.documentElement.dir = direction;
  
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (parent?.closest(".footer, .header, .contact-form, .coverflow, .hero__metric-value")) continue;
  
      const textNode = node as Text;
      let source = originalTextNodes.current.get(textNode);
      if (source === undefined) {
        source = textNode.nodeValue ?? "";
        originalTextNodes.current.set(textNode, source);
      }
  
      const trimmed = source.trim();
      if (!trimmed) continue;
      const translated = isEnglish ? languageMap[trimmed] ?? trimmed : trimmed;
      const start = source.indexOf(trimmed);
      textNode.nodeValue = source.slice(0, start) + translated + source.slice(start + trimmed.length);
    }
  
    root.querySelectorAll<HTMLElement>("input, textarea, select, button, a, nav, img").forEach((element) => {
      if (element.closest(".footer, .header, .contact-form, .coverflow")) return;
  
      let attributes = originalAttributes.current.get(element);
      if (!attributes) {
        attributes = new Map<string, string>();
        originalAttributes.current.set(element, attributes);
      }
  
      ["placeholder", "aria-label", "title", "alt"].forEach((attribute) => {
        const current = element.getAttribute(attribute);
        if (current === null) return;
        if (!attributes!.has(attribute)) attributes!.set(attribute, current);
        const source = attributes!.get(attribute)!;
        element.setAttribute(attribute, isEnglish ? languageMap[source] ?? source : source);
      });
    });
  }, [isEnglish]);
  
  const lastScrollY = useRef(0);
  
  useEffect(() => {
    lastScrollY.current = window.scrollY;
  
    const handleScroll = () => {
      const currentY = window.scrollY;
      const difference = currentY - lastScrollY.current;
  
      if (menuOpen || currentY < 40) {
        setHeaderHidden(false);
      } else if (difference > 5) {
        setHeaderHidden(true);
      } else if (difference < -5) {
        setHeaderHidden(false);
      }
  
      lastScrollY.current = currentY;
    };
  
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);
  
  const closeMenu = () => setMenuOpen(false);
  const sendPlaneRef = useRef<SVGSVGElement | null>(null);
  const sendResetTimer = useRef<number | null>(null);
  const projectTriggerRef = useRef<HTMLButtonElement | null>(null);
  const projectFieldRef = useRef<HTMLDivElement | null>(null);
  const sendPlaneAnimationRef = useRef<Animation | null>(null);
  
  useEffect(() => {
    return () => {
      if (sendResetTimer.current !== null) {
        window.clearTimeout(sendResetTimer.current);
        sendResetTimer.current = null;
      }
      sendPlaneAnimationRef.current?.cancel();
      sendPlaneAnimationRef.current = null;
    };
  }, []);
  
  useEffect(() => {
    if (!projectMenuOpen) return;
  
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!projectFieldRef.current?.contains(event.target as Node)) {
        setProjectMenuOpen(false);
      }
    };
  
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [projectMenuOpen]);
  
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedProject) {
      setProjectError(true);
      projectTriggerRef.current?.focus();
      return;
    }
    setProjectError(false);
    const formData = new FormData(event.currentTarget);
    formData.set("project", isEnglish ? (projectTypeEnglish[selectedProject] || selectedProject) : selectedProject);
    const requestMessage = [
      isEnglish ? "New Project Request — VAVION" : "طلب مشروع جديد — VAVION",
      "",
      `${isEnglish ? "Name" : "الاسم"}: ${formData.get("name") || (isEnglish ? "Not provided" : "غير محدد")}`,
      `${isEnglish ? "Email" : "البريد الإلكتروني"}: ${formData.get("email") || (isEnglish ? "Not provided" : "غير محدد")}`,
      `${isEnglish ? "Phone" : "رقم الهاتف"}: ${formData.get("phone") || (isEnglish ? "Not provided" : "غير محدد")}`,
      `${isEnglish ? "Project Type" : "نوع المشروع"}: ${formData.get("project") || (isEnglish ? "Not provided" : "غير محدد")}`,
      "",
      isEnglish ? "Project Details:" : "تفاصيل الفكرة:",
      String(formData.get("message") || (isEnglish ? "No details provided" : "لا توجد تفاصيل")),
    ].join("\n");
    const whatsappUrl = `https://wa.me/966538806338?text=${encodeURIComponent(requestMessage)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  
    if (sendResetTimer.current !== null) window.clearTimeout(sendResetTimer.current);
  
    setSent(true);
    const plane = sendPlaneRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  
    if (plane && !reduceMotion) {
      sendPlaneAnimationRef.current?.cancel();
      sendPlaneAnimationRef.current = plane.animate(
        [
          { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1, offset: 0 },
          { transform: "translate(-7px, 3px) rotate(9deg) scale(.92)", opacity: 1, offset: .2 },
          { transform: "translate(-88px, -42px) rotate(-17deg) scale(.48)", opacity: 0, offset: 1 },
        ],
        { duration: 560, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }
      );
    }
  
    sendResetTimer.current = window.setTimeout(() => {
      setSent(false);
      if (plane && !reduceMotion) {
        sendPlaneAnimationRef.current?.cancel();
        sendPlaneAnimationRef.current = plane.animate(
          [
            { transform: "translate(-62px, 18px) rotate(10deg) scale(.62)", opacity: 0 },
            { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
          ],
          { duration: 480, easing: "cubic-bezier(.2,.8,.3,1.15)", fill: "forwards" }
        );
      }
      sendResetTimer.current = null;
    }, 1600);
  };

  return (
    <div className="site-shell" dir={isEnglish ? "ltr" : "rtl"}>
      <header className={`header ${headerHidden && !menuOpen ? "header--hidden" : ""}`}>
        <div className="container header__inner">
          <Brand compact />
          <nav id="mobile-navigation" className={`nav ${menuOpen ? "nav--open" : ""}`} aria-label={isEnglish ? "Main navigation" : "التنقل الرئيسي"}>
            <a href="#about" onClick={closeMenu}>{isEnglish ? "About Us" : "من نحن"}</a>
            <a href="#services" onClick={closeMenu}>{isEnglish ? "Services" : "خدماتنا"}</a>
            <a href="#work" onClick={closeMenu}>{isEnglish ? "Our Work" : "أعمالنا"}</a>
            <a href="#process" onClick={closeMenu}>{isEnglish ? "Our Process" : "منهجيتنا"}</a>
            <a href="#contact" onClick={closeMenu}>{isEnglish ? "Contact" : "تواصل معنا"}</a>
          </nav>
          <div className="header__actions">
            <button className="language" type="button" onClick={() => setIsEnglish((current) => !current)} aria-label={isEnglish ? "Switch to Arabic" : "Switch to English"}>{isEnglish ? "AR" : "EN"}</button>
            <a className="button button--small" href="#contact" onClick={(event) => { event.preventDefault(); closeMenu(); setHeaderHidden(false); document.getElementById("contact")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }}>{isEnglish ? "Start a Project" : "ابدأ مشروعك"} <Icon name="arrow" size={17} /></a>
            <button
              className="menu-button"
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? (isEnglish ? "Close menu" : "إغلاق القائمة") : (isEnglish ? "Open menu" : "فتح القائمة")}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <svg className="menu-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path className="menu-icon__bar menu-icon__bar--top" d="M3.5 6.5H20.5" />
                <path className="menu-icon__bar menu-icon__bar--middle" d="M3.5 12H20.5" />
                <path className="menu-icon__bar menu-icon__bar--bottom" d="M3.5 17.5H20.5" />
                <path className="menu-icon__loop menu-icon__loop--top" d="M4.5 6.5H13.5C20 6.5 20 17.5 13.5 17.5" />
                <path className="menu-icon__loop menu-icon__loop--bottom" d="M4.5 17.5H13.5C20 17.5 20 6.5 13.5 6.5" />
                <path className="menu-icon__cross menu-icon__cross--one" d="M7 7L17 17" />
                <path className="menu-icon__cross menu-icon__cross--two" d="M7 17L17 7" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section id="home" className="hero">
          <div className="hero__glow" />
          <img className="hero__visual" src="/assets/hero-sculpture.png" alt="" />
          <div className="container hero__content">
            <div className="eyebrow"><span /> نطوّر ما هو أبعد من المتوقع</div>
            <h1>نحوّل الأفكار إلى تجارب رقمية <em>تصنع الفرق.</em></h1>
            <p>نبني منتجات رقمية جريئة تجمع بين الاستراتيجية، التصميم، والتقنية لتمنح علامتك مساحة أكبر للنمو.</p>
            <div className="hero__actions">
              <a className="button button--secondary" href="#work">اكتشف أعمالنا <Icon name="arrow" /></a>
              <a className="button button--primary" href="#contact">ابدأ مشروعك <Icon name="arrow" /></a>
            </div>
            <div className="hero__metrics">
              <div><MetricCounter value={68} prefix="+" /><span>مشروعاً رقمياً</span></div>
              <div><MetricCounter value={12} /><span>قطاعاً مختلفاً</span></div>
              <div><MetricCounter value={96} suffix="%" /><span>رضا العملاء</span></div>
            </div>
          </div>
          <div className="scroll-hint"><span>اكتشف المزيد</span><i /></div>
        </section>

        <section id="about" className="section about">
          <div className="container">
            <div className="section-kicker"><span>01</span> من نحن</div>
            <div className="about__grid">
              <div className="about__copy">
                <h2>نصنع التقنية التي تدفع <em>الأعمال للأمام.</em></h2>
                <p className="lead">VAVION DEVELOPMENT هو الذراع التقني لشركة VAVION GROUP، حيث ندمج التفكير الاستراتيجي مع الحِرفية الرقمية لبناء منتجات لا تكتفي بالعمل، بل تترك أثراً.</p>
                <p>نبدأ دائماً من الهدف، ونختار التقنية التي تخدمه. نؤمن أن أفضل الحلول هي التي تبدو بسيطة للمستخدم، مهما كان ما خلفها متقدماً.</p>
                <a className="text-link" href="#services">اكتشف خبراتنا <Icon name="arrow" size={18} /></a>
              </div>
              <div className="about__art" aria-hidden="true">
                <div className="orbit orbit--one"><i /></div>
                <div className="orbit orbit--two"><i /></div>
                <div className="art-core"><VavionLogo /></div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="section services">
          <div className="container">
            <div className="section-heading">
              <div><div className="section-kicker"><span>02</span> ما نقدّمه</div><h2>حلول رقمية متكاملة.<br /><em>من الفكرة إلى الإطلاق.</em></h2></div>
              <p>فريق متعدد الخبرات يعمل كوحدة واحدة لتحويل التحديات المعقدة إلى تجارب واضحة وفعّالة.</p>
            </div>
            <div className="services__grid">
              {services.map((service) => (
                <article className="service-card" key={service.number}>
                  <span className="service-card__number">{service.number}</span>
                  <div className="service-card__icon"><Icon name={service.icon} /></div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <a href="#contact" aria-label={`اطلب خدمة ${service.title}`}><Icon name="arrow" size={18} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="section work">
          <div className="container">
            <div className="section-heading section-heading--align">
              <div><div className="section-kicker"><span>03</span> أعمال مختارة</div><h2>مشاريع<br /><em>من أعمالنا.</em></h2></div>
              <p>مجموعة من المواقع والمنصات التي صممناها وطوّرناها، لكل مشروع هويته وتجربته الخاصة.</p>
            </div>
            <div
              className="coverflow"
              role="region"
              aria-label="معرض المشاريع"
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") emblaApi?.scrollNext();
                if (event.key === "ArrowLeft") emblaApi?.scrollPrev();
              }}
              tabIndex={0}
            >
              <div className="coverflow__viewport" ref={emblaRef}>
                  <div className="coverflow__container">
                    {portfolioProjects.map((project, index) => {
                      const isActive = index === activeProject;
                      const content = (
                        <>
                          <div className="coverflow__image">
                            <img src={project.preview} alt={`معاينة موقع ${project.name}`} loading="lazy" onError={(event) => { event.currentTarget.style.opacity = "0"; }} />
                            <i><Icon name="arrow" size={18} /></i>
                          </div>
                          <div className="coverflow__card-title">
                            <span>{isEnglish ? (portfolioEnglish[project.category] || project.category) : project.category}</span>
                            <strong>{project.name}</strong>
                          </div>
                        </>
                      );
                      return (
                        <div className={`coverflow__slide ${isActive ? "coverflow__slide--active" : ""}`} key={project.name}>
                          <a
                            className={`coverflow__card ${isActive ? "coverflow__card--active" : ""}`}
                            href={project.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={isActive ? `فتح موقع ${project.name}` : `عرض مشروع ${project.name}`}
                            onClick={(event) => {
                              if (!isActive) {
                                event.preventDefault();
                                emblaApi?.scrollTo(index);
                              }
                            }}
                          >
                            {content}
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              <div className="coverflow__controls">
                <PrevButton className="coverflow__arrow" disabled={prevBtnDisabled} onClick={onPrevButtonClick} aria-label="المشروع السابق" />
                <div className="coverflow__indicators" aria-label="اختيار المشروع">
                  {scrollSnaps.map((_, index) => (
                    <CarouselIndicator
                      key={index}
                      className={`coverflow__dot ${index === activeProject ? "coverflow__dot--active" : ""}`}
                      onClick={() => onDotButtonClick(index)}
                      aria-label={`الانتقال إلى المشروع ${index + 1}`}
                      aria-current={index === activeProject ? "true" : undefined}
                    />
                  ))}
                </div>
                <NextButton className="coverflow__arrow" disabled={nextBtnDisabled} onClick={onNextButtonClick} aria-label="المشروع التالي" />
              </div>
              <div className="coverflow__details" aria-live="polite">
                <div className="coverflow__details-heading">
                  <span>{isEnglish ? "Project overview" : "لمحة سريعة عن المشروع"}</span>
                  <h3>{portfolioProjects[activeProject].name}</h3>
                </div>
                <p>{isEnglish ? (portfolioEnglish[portfolioProjects[activeProject].description] || portfolioProjects[activeProject].description) : portfolioProjects[activeProject].description}</p>
                <div className="coverflow__tags">
                  <span>{isEnglish ? (portfolioEnglish[portfolioProjects[activeProject].category] || portfolioProjects[activeProject].category) : portfolioProjects[activeProject].category}</span>
                  <span>{isEnglish ? "Responsive Design" : "تصميم متجاوب"}</span>
                  <span>{isEnglish ? "Modern User Experience" : "تجربة استخدام عصرية"}</span>
                </div>
                <a href={portfolioProjects[activeProject].url} target="_blank" rel="noreferrer">{isEnglish ? "Explore Website" : "استكشف الموقع"} <Icon name="arrow" size={16} /></a>
              </div>
            </div>
          </div>
        </section>

        <section className="section why">
          <div className="container">
            <div className="section-heading">
              <div><div className="section-kicker"><span>05</span> لماذا VAVION</div><h2><span className="why-heading__lead">شريك تقني يفكّر</span><em>بعقلية عملك.</em></h2></div>
              <p>لا نسلّم مشروعاً فقط، بل نبني شراكة مستمرة هدفها تحقيق قيمة حقيقية وقابلة للتوسع.</p>
            </div>
            <div className="why__grid">
              {[
                ["01", "دقة في التفاصيل", "من أصغر حركة إلى أكبر قرار تقني، لا نترك شيئاً للصدفة."],
                ["02", "وضوح كامل", "تواصل مستمر، مراحل واضحة، وقرارات مبنية على بيانات."],
                ["03", "جودة بلا مساومة", "معايير عالية في التصميم، الكود، الأداء، والأمان."],
                ["04", "ابتكار له هدف", "نستخدم الجديد حين يصنع فرقاً، لا لمجرد أنه جديد."],
              ].map((item) => <article key={item[0]}><span>{item[0]}</span><h3>{item[1]}</h3><p>{item[2]}</p><Icon name="check" /></article>)}
            </div>
          </div>
        </section>

        <section id="process" className="section process">
          <div className="container">
            <div className="process__intro">
              <div className="section-kicker"><span>06</span> كيف نعمل</div>
              <h2>مسار واضح.<br /><em>نتائج استثنائية.</em></h2>
              <p>منهجية مرنة تُبقيك قريباً من كل قرار، وتضمن أن يصل المنتج إلى السوق بأفضل صورة.</p>
            </div>
            <div className="timeline">
              {workflow.map((step) => <article key={step[0]}><span>{step[0]}</span><div><h3>{step[1]}</h3><p>{step[2]}</p></div></article>)}
            </div>
          </div>
        </section>

        <section className="technologies">
          <div className="container">
            <p>تقنيات نثق بها لبناء منتجات قوية وقابلة للتوسع</p>
            <div className="tech-row">
              {["React", "Next.js", "Node.js", "Flutter", "Python", "AWS", "Figma"].map((tech) => <span key={tech}>{tech}</span>)}
            </div>
          </div>
        </section>

        <section id="contact" className="section contact">
          <div className="contact__orb" />
          <div className="container contact__grid">
            <div className="contact__copy">
              <div className="section-kicker"><span>07</span> لنبدأ</div>
              <h2>مشروعك القادم<br />يبدأ <em>بفكرة.</em></h2>
              <p>شاركنا ما تفكر فيه، وسنعود إليك خلال يوم عمل واحد لنبحث معاً كيف نحوّله إلى منتج استثنائي.</p>
              <a className="whatsapp" href="https://wa.me/966538806338" target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> تواصل مباشرة عبر WhatsApp <Icon name="arrow" size={18} /></a>
            </div>
            <form className="contact-form" onSubmit={submit}>
              <label>{isEnglish ? "Full Name" : "الاسم الكامل"}<input name="name" placeholder={isEnglish ? "Enter your name" : "اكتب اسمك"} required /></label>
              <div className="form-row">
                <label>{isEnglish ? "Email" : "البريد الإلكتروني"}<input name="email" type="email" placeholder={isEnglish ? "Email address" : "name@company.com"} required /></label>
                <label>{isEnglish ? "Phone Number" : "رقم الهاتف"}<input name="phone" type="tel" placeholder="+966 5X XXX XXXX" /></label>
              </div>
              <div className="project-field" ref={projectFieldRef} onKeyDown={(event) => {
                if (event.key === "Escape" && projectMenuOpen) {
                  event.preventDefault();
                  setProjectMenuOpen(false);
                  projectTriggerRef.current?.focus();
                  return;
                }
                if ((event.key === "ArrowDown" || event.key === "ArrowUp") && projectMenuOpen) {
                  const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".project-select-option"));
                  if (options.length === 0) return;
                  event.preventDefault();
                  const currentIndex = options.indexOf(document.activeElement as HTMLButtonElement);
                  const direction = event.key === "ArrowDown" ? 1 : -1;
                  const nextIndex = currentIndex < 0 ? 0 : (currentIndex + direction + options.length) % options.length;
                  options[nextIndex].focus();
                }
              }}>
                <span className="project-field__label">{isEnglish ? "Project Type" : "نوع المشروع"}</span>
                <button ref={projectTriggerRef} className={`project-select-trigger ${projectMenuOpen ? "project-select-trigger--open" : ""} ${selectedProject ? "has-value" : ""}`} type="button" aria-haspopup="listbox" aria-expanded={projectMenuOpen} aria-controls={projectMenuOpen ? "project-type-options" : undefined} aria-required="true" aria-invalid={projectError} aria-describedby={projectError ? "project-type-error" : undefined} onClick={() => setProjectMenuOpen((open) => !open)}>
                  <span>{selectedProject ? (isEnglish ? (projectTypeEnglish[selectedProject] || selectedProject) : selectedProject) : (isEnglish ? "Select a project type" : "اختر نوع المشروع")}</span><i className="project-select-chevron" aria-hidden="true" />
                </button>
                {projectMenuOpen && <div id="project-type-options" className="project-select-menu" role="listbox" aria-label={isEnglish ? "Project Type" : "نوع المشروع"}>
                  {["موقع إلكتروني", "تطبيق هاتف", "متجر إلكتروني", "نظام مخصص", "خدمة أخرى"].map((project) => (
                    <button className={`project-select-option ${selectedProject === project ? "project-select-option--selected" : ""}`} type="button" role="option" aria-selected={selectedProject === project} key={project} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setSelectedProject(project); setProjectError(false); setProjectMenuOpen(false); projectTriggerRef.current?.focus(); }}>
                      <span>{isEnglish ? (projectTypeEnglish[project] || project) : project}</span><i aria-hidden="true">{selectedProject === project ? <Icon name="check" size={15} /> : <Icon name="arrow" size={15} />}</i>
                    </button>
                  ))}
                </div>}
                {projectError && <p id="project-type-error" className="project-field__error" role="alert">{isEnglish ? "Please select a project type." : "يرجى اختيار نوع المشروع."}</p>}
              </div>
              <label>{isEnglish ? "Tell us about your idea" : "حدثنا عن فكرتك"}<textarea name="message" rows={3} placeholder={isEnglish ? "What would you like to build?" : "ما الذي ترغب في بنائه؟"} required /></label>
              <button className={`button send-button ${sent ? "send-button--sent" : ""}`} type="submit" aria-live="polite">
                <span className="send-button__label">{sent ? (isEnglish ? "Your request has been received" : "تم استلام رسالتك") : (isEnglish ? "Send Request" : "إرسال الطلب")}</span>
                <span className="send-plane" aria-hidden="true">
                  <svg ref={sendPlaneRef} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.5 2.5 9 11M17.5 2.5l-5 15-3.5-6.5L2.5 7.5l15-5Z" />
                  </svg>
                </span>
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__container">
          <div className="footer__top">
            <div className="footer__brand">
              <a className="footer__identity" href="#home" aria-label="VAVION home">
                <span className="footer__brand-mark" aria-hidden="true">V</span>
                <span>VAVION</span>
              </a>
              <p>{isEnglish ? "© 2026 VAVION. All rights reserved." : "© 2026 VAVION. جميع الحقوق محفوظة."}</p>
            </div>
            <nav className="footer__links" aria-label="Footer navigation">
              <div className="footer__group">
                <b>{isEnglish ? "Pages" : "الصفحات"}</b>
                <a href="#about">{isEnglish ? "About Us" : "من نحن"}</a>
                <a href="#services">{isEnglish ? "Services" : "خدماتنا"}</a>
                <a href="#work">{isEnglish ? "Our Work" : "أعمالنا"}</a>
                <a href="#process">{isEnglish ? "Our Process" : "منهجيتنا"}</a>
              </div>
              <div className="footer__group">
                <b>{isEnglish ? "Contact" : "التواصل"}</b>
                <a className="footer__contact-value" href="mailto:vavion.2030@gmail.com">vavion.2030@gmail.com</a>
                <a className="footer__contact-value" href="https://wa.me/966538806338" target="_blank" rel="noopener noreferrer" dir="ltr">+**********</a>
              </div>
              <div className="footer__group footer__branches">
                <b>{isEnglish ? "Branches" : "الفروع"}</b>
                <span>{isEnglish ? "Jeddah, Saudi Arabia" : "المملكة العربية السعودية، جدة"}</span>
                <span>{isEnglish ? "Al Madinah, Saudi Arabia" : "المملكة العربية السعودية، المدينة المنورة"}</span>
                <span>{isEnglish ? "Amsterdam, Netherlands" : "هولندا، أمستردام"}</span>
                <span>{isEnglish ? "Damascus, Syria" : "سوريا، دمشق"}</span>
              </div>
              <div className="footer__group">
                <b>{isEnglish ? "Account" : "الحساب"}</b>
                <a href="#contact">{isEnglish ? "Start a Project" : "ابدأ مشروعك"}</a>
                <a href="#home">{isEnglish ? "Back to top" : "العودة للأعلى"} <Icon name="arrow" size={15} /></a>
              </div>
            </nav>
          </div>
          <div className="footer__watermark" aria-hidden="true">VAVION</div>
        </div>
      </footer>
    </div>
  );
}

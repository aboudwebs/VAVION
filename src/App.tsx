import { FormEvent, Suspense, lazy, useCallback, useEffect, useState } from "react";
import { getHeroTier, type HeroTier } from "./hero/capability";

// The 3D hero lives in its own chunk, so it never delays the first paint.
const HeroScene = lazy(() => import("./hero/HeroScene"));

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
  const paths: Record<IconName, React.ReactNode> = {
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

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#home" className={`brand ${compact ? "brand--compact" : ""}`} aria-label="VAVION DEVELOPMENT">
      <img src="/assets/vavion-development.png" alt="VAVION DEVELOPMENT" />
    </a>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("الكل");
  const [sent, setSent] = useState(false);
  const [heroTier, setHeroTier] = useState<HeroTier>("off");
  const [sceneReady, setSceneReady] = useState(false);

  // Start the animated hero only once the page is idle, and only on devices that
  // can afford it. Everyone else keeps the still image.
  useEffect(() => {
    const tier = getHeroTier();
    if (tier === "off") return;
    const start = () => setHeroTier(tier);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 600);
    return () => window.clearTimeout(id);
  }, []);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleSceneFail = useCallback(() => {
    setSceneReady(false);
    setHeroTier("off");
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <div className="site-shell" dir="rtl">
      <header className="header">
        <div className="container header__inner">
          <Brand compact />
          <nav className={`nav ${menuOpen ? "nav--open" : ""}`} aria-label="التنقل الرئيسي">
            <a href="#about" onClick={closeMenu}>من نحن</a>
            <a href="#services" onClick={closeMenu}>خدماتنا</a>
            <a href="#work" onClick={closeMenu}>أعمالنا</a>
            <a href="#process" onClick={closeMenu}>منهجيتنا</a>
            <a href="#contact" onClick={closeMenu}>تواصل معنا</a>
          </nav>
          <div className="header__actions">
            <button className="language" type="button" aria-label="Switch to English">EN</button>
            <a className="button button--small" href="#contact">ابدأ مشروعك <Icon name="arrow" size={17} /></a>
            <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="فتح القائمة" aria-expanded={menuOpen}>
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section id="home" className={`hero${sceneReady ? " hero--3d" : ""}`}>
          <div className="hero__glow" />
          <img className={`hero__visual${sceneReady ? " is-hidden" : ""}`} src="/assets/hero-sculpture.png" alt="" />
          {heroTier !== "off" && (
            <Suspense fallback={null}>
              <HeroScene tier={heroTier} ready={sceneReady} onReady={handleSceneReady} onFail={handleSceneFail} />
            </Suspense>
          )}
          <div className="container hero__content">
            <div className="eyebrow"><span /> نطوّر ما هو أبعد من المتوقع</div>
            <h1>نحوّل الأفكار إلى تجارب رقمية <em>تصنع الفرق.</em></h1>
            <p>نبني منتجات رقمية جريئة تجمع بين الاستراتيجية، التصميم، والتقنية لتمنح علامتك مساحة أكبر للنمو.</p>
            <div className="hero__actions">
              <a className="button" href="#work">اكتشف أعمالنا <Icon name="arrow" /></a>
              <a className="text-link" href="#contact">ابدأ مشروعك <span>↗</span></a>
            </div>
            <div className="hero__metrics">
              <div><strong>+68</strong><span>مشروعاً رقمياً</span></div>
              <div><strong>12</strong><span>قطاعاً مختلفاً</span></div>
              <div><strong>96%</strong><span>رضا العملاء</span></div>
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
                <p className="lead">VAVION DEVELOPMENT هو الذراع التقني لشركة VAVION، حيث ندمج التفكير الاستراتيجي مع الحِرفية الرقمية لبناء منتجات لا تكتفي بالعمل، بل تترك أثراً.</p>
                <p>نبدأ دائماً من الهدف، ونختار التقنية التي تخدمه. نؤمن أن أفضل الحلول هي التي تبدو بسيطة للمستخدم، مهما كان ما خلفها متقدماً.</p>
                <a className="text-link" href="#services">اكتشف خبراتنا <span>↗</span></a>
              </div>
              <div className="about__art" aria-hidden="true">
                <div className="orbit orbit--one"><i /></div>
                <div className="orbit orbit--two"><i /></div>
                <div className="art-core"><span>V</span><small>VISION / CODE / IMPACT</small></div>
                <div className="floating-label">DIGITAL<br />CRAFT</div>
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
              <div><div className="section-kicker"><span>03</span> أعمال مختارة</div><h2>منتجات رقمية<br /><em>صُنعت لتنجح.</em></h2></div>
              <div className="filters" aria-label="تصفية المشاريع">
                {["الكل", "منصات", "تطبيقات", "تجارة إلكترونية"].map((item) => (
                  <button type="button" className={filter === item ? "active" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>
                ))}
              </div>
            </div>
            <article className="featured-project">
              <div className="featured-project__image">
                <img src="/assets/device-mockups.png" alt="نماذج لأجهزة تعرض منصة ARAQ المالية" />
                <span>مشروع مميز / 2025</span>
              </div>
              <div className="featured-project__info">
                <div className="project-tags"><span>FINTECH</span><span>PRODUCT DESIGN</span><span>DEVELOPMENT</span></div>
                <h3>ARAQ</h3>
                <h4>منصة مالية تعيد تعريف تجربة الاستثمار.</h4>
                <p>صممنا وطوّرنا منظومة رقمية متكاملة، تختصر البيانات المعقدة في قرارات واضحة وتجربة سلسة عبر جميع الأجهزة.</p>
                <div className="project-result"><strong>+42%</strong><span>نمو في تفاعل المستخدمين خلال أول 3 أشهر</span></div>
                <a className="button button--outline" href="#case-study">استكشف دراسة الحالة <Icon name="arrow" /></a>
              </div>
            </article>
            <div className="project-pair">
              <article className="mini-project mini-project--orange">
                <div className="mini-project__screen">
                  <div className="phone"><div className="phone__top" /><span className="phone__logo">نواة</span><b>صحتك، أقرب إليك.</b><div className="phone__cards"><i /><i /><i /></div></div>
                </div>
                <div className="mini-project__meta"><span>تطبيقات الهواتف / صحة</span><h3>نواة <i>↗</i></h3></div>
              </article>
              <article className="mini-project mini-project--sand">
                <div className="store-ui"><div className="store-ui__nav">MIRA <span>SHOP &nbsp; JOURNAL &nbsp; ABOUT</span></div><div className="store-ui__product"><i /><div><small>NEW COLLECTION</small><b>Designed for<br />quiet moments.</b><button>EXPLORE</button></div></div></div>
                <div className="mini-project__meta"><span>تجارة إلكترونية / أزياء</span><h3>MIRA <i>↗</i></h3></div>
              </article>
            </div>
          </div>
        </section>

        <section id="case-study" className="section case-study">
          <div className="container case-study__grid">
            <div>
              <div className="section-kicker"><span>04</span> من الفكرة إلى الأثر</div>
              <h2>كل مشروع قصة<br /><em>نجاح قابلة للقياس.</em></h2>
            </div>
            <div className="case-study__steps">
              <div><span>التحدّي</span><p>تجربة متشعبة وبيانات كثيرة جعلت اتخاذ القرار بطيئاً وصعباً.</p></div>
              <div><span>الحلّ</span><p>نظام موحّد، واجهة واضحة، ومسارات ذكية مصممة حول احتياج المستخدم.</p></div>
              <div><span>النتيجة</span><p>زمن إنجاز أقل، تفاعل أعلى، ومنتج جاهز للنمو في أسواق جديدة.</p></div>
            </div>
          </div>
        </section>

        <section className="section why">
          <div className="container">
            <div className="section-heading">
              <div><div className="section-kicker"><span>05</span> لماذا VAVION</div><h2>شريك تقني يفكّر<br /><em>بعقلية عملك.</em></h2></div>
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
              <a className="whatsapp" href="https://wa.me/" target="_blank" rel="noreferrer"><Icon name="whatsapp" /> تواصل مباشرة عبر WhatsApp <span>↗</span></a>
            </div>
            <form className="contact-form" onSubmit={submit}>
              <label>الاسم الكامل<input name="name" placeholder="اكتب اسمك" required /></label>
              <div className="form-row">
                <label>البريد الإلكتروني<input name="email" type="email" placeholder="name@company.com" required /></label>
                <label>رقم الهاتف<input name="phone" type="tel" placeholder="+966 5X XXX XXXX" /></label>
              </div>
              <label>نوع المشروع<select name="project" defaultValue=""><option value="" disabled>اختر نوع المشروع</option><option>موقع إلكتروني</option><option>تطبيق هاتف</option><option>متجر إلكتروني</option><option>نظام مخصص</option><option>خدمة أخرى</option></select></label>
              <label>حدثنا عن فكرتك<textarea name="message" rows={3} placeholder="ما الذي ترغب في بنائه؟" required /></label>
              <button className="button" type="submit">{sent ? "تم استلام رسالتك" : "إرسال الطلب"} <Icon name={sent ? "check" : "arrow"} /></button>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer__top">
            <div><Brand /><p>نبني تجارب رقمية ترفع سقف الممكن.</p></div>
            <div className="footer__links"><div><b>روابط سريعة</b><a href="#about">من نحن</a><a href="#services">خدماتنا</a><a href="#work">أعمالنا</a></div><div><b>تواصل</b><a href="mailto:hello@vavion.com">hello@vavion.com</a><a href="tel:+966500000000">+966 50 000 0000</a><span>الرياض، السعودية</span></div></div>
          </div>
          <div className="footer__bottom"><span>© 2025 VAVION DEVELOPMENT. جميع الحقوق محفوظة.</span><span>قسم البرمجة والتطوير الرقمي التابع لشركة VAVION</span><a href="#home">العودة للأعلى ↑</a></div>
        </div>
      </footer>
    </div>
  );
}

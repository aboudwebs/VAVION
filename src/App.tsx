import { FormEvent, useEffect, useRef, useState } from "react";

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
  const [headerHidden, setHeaderHidden] = useState(false);
  const [sent, setSent] = useState(false);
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
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <div className="site-shell" dir="rtl">
      <header className={`header ${headerHidden && !menuOpen ? "header--hidden" : ""}`}>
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
        <section id="home" className="hero">
          <div className="hero__glow" />
          <img className="hero__visual" src="/assets/hero-sculpture.png" alt="" />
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
              <div><div className="section-kicker"><span>03</span> أعمال مختارة</div><h2>مشاريع حقيقية<br /><em>من أعمالنا.</em></h2></div>
              <p>مجموعة من المواقع والمنصات التي صممناها وطوّرناها، لكل مشروع هويته وتجربته الخاصة.</p>
            </div>
            <div className="portfolio-grid">
              {[
                { name: "Veltrion Motors", category: "سيارات", description: "منصة عصرية وفاخرة لعالم السيارات", url: "https://veltrion-motors.onrender.com/", preview: "https://image.thum.io/get/width/1100/noanimate/wait/5/https://veltrion-motors.onrender.com/" },
                { name: "R3 Car", category: "سيارات", description: "واجهة عصرية لعروض السيارات", url: "https://r3-car-a4n2.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://r3-car-a4n2.onrender.com/" },
                { name: "LIVORA", category: "أثاث", description: "معرض أثاث بتجربة رقمية راقية", url: "https://livora-7u3a.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://livora-7u3a.onrender.com/" },
                { name: "Titan Motors", category: "سيارات", description: "منصة متخصصة بعالم السيارات", url: "https://titan-motors.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://titan-motors.onrender.com" },
                { name: "Zadona", category: "موقع إلكتروني", description: "موقع إلكتروني بهوية عصرية", url: "https://zadona-syr.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://zadona-syr.onrender.com" },
                { name: "Alhaytham Electric", category: "كهربائيات", description: "حلول وخدمات كهربائية", url: "https://alhaytham-electric-03cl.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://alhaytham-electric-03cl.onrender.com" },
                { name: "Pianno Home", category: "منزل وأثاث", description: "تجربة تسوق للأثاث والمنزل", url: "https://pianno-home.onrender.com", preview: "https://image.thum.io/get/width/1100/noanimate/https://pianno-home.onrender.com" },
              ].map((project, index) => (
                <a className="portfolio-card" href={project.url} target="_blank" rel="noreferrer" key={project.name}>
                  <div className="portfolio-card__image">
                    <img src={project.preview} alt={`معاينة موقع ${project.name}`} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                    <span>مشروع / {String(index + 1).padStart(2, "0")}</span>
                    <i>↗</i>
                  </div>
                  <div className="portfolio-card__info">
                    <div className="portfolio-card__top"><span>{project.category}</span><small>{String(index + 1).padStart(2, "0")} / 07</small></div>
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                  </div>
                </a>
              ))}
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
            <div className="footer__links"><div><b>روابط سريعة</b><a href="#about">من نحن</a><a href="#services">خدماتنا</a><a href="#work">أعمالنا</a></div><div><b>تواصل معنا</b><a href="mailto:vavion.2030@gmail.com">vavion.2030@gmail.com</a><a href="tel:+966538806338" dir="ltr">+966538806338</a></div><div><b>فروعنا</b><span>الرياض، السعودية</span><span>المدينة المنورة، السعودية</span><span>هولندا</span><span>سوريا</span></div></div>
          </div>
          <div className="footer__bottom"><span>© 2025 VAVION DEVELOPMENT. جميع الحقوق محفوظة.</span><span>قسم البرمجة والتطوير الرقمي التابع لشركة VAVION</span><a href="#home">العودة للأعلى ↑</a></div>
        </div>
      </footer>
    </div>
  );
}

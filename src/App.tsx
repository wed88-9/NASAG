import './App.css'
import { useEffect, useState } from 'react'
type Package = {
  id: number
  name_ar: string
  name_en: string
  description_ar: string
  description_en: string
  price: number | null
  show_price: boolean
  is_active: boolean
}
function App() {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const form = e.currentTarget;
  const formData = new FormData(form);

  const data = {
    customer_name: formData.get("customer_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    service_id: Number(formData.get("service_id")),
    project_details: formData.get("project_details"),
  };

  try {
  const response = await fetch("http://localhost:5000/api/requests", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (result.status === "success") {
    alert("تم إرسال طلبك بنجاح!");
    form.reset();
  } else {
    alert("تعذر إرسال الطلب، حاولي مرة أخرى.");
  }
} catch (error) {
  console.error("Submit error:", error);
  alert("حدث خطأ أثناء إرسال الطلب.");
}
};
  const [packages, setPackages] = useState<Package[]>([])
const [loadingPackages, setLoadingPackages] = useState(true)
useEffect(() => {
  const fetchPackages = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/packages')
      const result = await response.json()

      if (result.status === 'success') {
        setPackages(result.data)
      }
    } catch (error) {
      console.error('Packages error:', error)
    } finally {
      setLoadingPackages(false)
    }
  }

  fetchPackages()
}, [])
  return (
    <main dir="rtl">

      <header className="navbar">
        <a href="#" className="logo">NASAQ<span>.</span></a>

        <nav>
          <a href="#home">الرئيسية</a>
          <a href="#about">من نحن</a>
          <a href="#services">خدماتنا</a>
          <a href="#packages">باقاتنا</a>
          <a href="#work">أعمالنا</a>
          <a href="#contact">تواصل معنا</a>
        </nav>

        <a href="#contact" className="nav-button">
          اطلب خدمتك
        </a>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">وكالة نسق للتسويق</p>

            <h1>نرتّب الأفكار ونصنع الأثر</h1>
          <p className="hero-description">
            نصنع حضور علامتك التجارية، ونحوّل أفكارك
            إلى تجارب تسويقية تترك أثراً.
          </p>

          <div className="hero-buttons">
            <a href="#services" className="primary-button">
              اكتشف خدماتنا
            </a>

            <a href="#contact" className="secondary-button">
              ابدأ مشروعك معنا
            </a>
          </div>
        </div>

        <div className="hero-decoration">
          <span>NASAQ</span>
          <div className="decoration-line"></div>
          <p>CREATIVE MARKETING AGENCY</p>
        </div>
      </section>

      <section className="about" id="about">
        <p className="eyebrow">من نحن</p>
        <h2>نرتّب الأفكار، ونصنع حضوراً مختلفاً.</h2>
        <p>
          نحن وكالة تسويق نؤمن أن لكل علامة تجارية قصة تستحق
          أن تُروى بأسلوبها الخاص. نعمل على بناء استراتيجيات
          وصناعة محتوى يعكس هوية العلامات التجارية ويصل إلى جمهورها.
        </p>
      </section>

      <section className="services" id="services">
        <p className="eyebrow">ماذا نقدم؟</p>
        <h2>خدماتنا</h2>

        <div className="service-grid">
          <div className="service-card">
            <span>01</span>
            <h3>إدارة حسابات التواصل</h3>
            <p>نخطط وندير حضور علامتك التجارية على المنصات الرقمية.</p>
          </div>

          <div className="service-card">
            <span>02</span>
            <h3>صناعة المحتوى</h3>
            <p>نصنع محتوى إبداعياً يعكس هويتك ويجذب جمهورك.</p>
          </div>

          <div className="service-card">
            <span>03</span>
            <h3>الحملات الإعلانية</h3>
            <p>نخطط وننفذ حملات إعلانية تحقق أهدافك التسويقية.</p>
          </div>

          <div className="service-card">
            <span>04</span>
            <h3>الاستراتيجية التسويقية</h3>
            <p>نضع الخطط التي تساعد علامتك التجارية على النمو.</p>
          </div>

          <div className="service-card">
            <span>05</span>
            <h3>الهوية البصرية والتصميم</h3>
            <p>نبني هوية بصرية تعبّر عن شخصية علامتك التجارية.</p>
          </div>

          <div className="service-card">
            <span>06</span>
            <h3>التسويق عبر المؤثرين</h3>
            <p>نربط علامتك التجارية بالمؤثرين المناسبين لجمهورك.</p>
          </div>
        </div>
      </section>
<section className="packages" id="packages">
  <div className="packages-content">
  <p className="eyebrow">اختر ما يناسبك</p>

  <h2>باقاتنا التسويقية</h2>

  <p className="packages-description">
    حلول تسويقية مرنة تساعد علامتك التجارية على النمو والتميز.
  </p>

  {loadingPackages ? (
    <p>جاري تحميل الباقات...</p>
  ) : packages.length === 0 ? (
    <p>لا توجد باقات متاحة حاليًا.</p>
  ) : (
    <div className="packages-grid">
      {packages.map((pkg) => (
        <div className="package-card" key={pkg.id}>
          <h3>{pkg.name_ar}</h3>

          <p>{pkg.description_ar}</p>

          {pkg.show_price && pkg.price !== null && (
            <h3>{pkg.price} ريال</h3>
          )}

          <a href="#contact">اطلب عرض سعر</a>
        </div>
      ))}
    </div>
  )}
</div>
</section>



<section className="portfolio" id="work">
  <div className="section-heading">
    <span>أعمالنا</span>
    <h2>أفكار تتحول إلى نتائج</h2>
    <p>
      نستعرض نماذج من الخدمات والحلول الإبداعية التي تقدمها NASAQ.
    </p>
  </div>

  <div className="portfolio-grid">
    <div className="portfolio-card">
      <div className="portfolio-image">01</div>
      <h3>الهوية البصرية</h3>
      <p>تصميم هوية تعكس شخصية العلامة التجارية.</p>
    </div>

    <div className="portfolio-card">
      <div className="portfolio-image">02</div>
      <h3>الحملات التسويقية</h3>
      <p>أفكار إبداعية لحملات تسويقية مؤثرة.</p>
    </div>

    <div className="portfolio-card">
      <div className="portfolio-image">03</div>
      <h3>صناعة المحتوى</h3>
      <p>محتوى جذاب يعبّر عن العلامة التجارية.</p>
    </div>
  </div>
  <section className="request" id="request">
  <div className="section-heading">
    <span>ابدأ مشروعك معنا</span>
    <h2>خلّنا نرتب أفكارك</h2>
    <p>عبّئ النموذج وسنتعرف على احتياجات مشروعك.</p>
  </div>

  <form
  className="request-form"
  onSubmit={handleSubmit}
>
    <div className="form-group">
      <label>الاسم الكامل</label>
      <input type="text" name="customer_name" placeholder="اكتب اسمك" required />
    </div>

    <div className="form-group">
      <label>البريد الإلكتروني</label>
     <input type="email" name="email" placeholder="example@email.com" required />
    </div>

    <div className="form-group">
      <label>رقم الجوال</label>
     <input type="tel" name="phone" placeholder="05xxxxxxxx" required />
    </div>

    <div className="form-group">
      <label>الخدمة المطلوبة</label>
      <select name="service_id" required defaultValue="">
       <option value="" disabled>اختر الخدمة</option>
<option value="1">إدارة حسابات التواصل الاجتماعي</option>
<option value="2">صناعة المحتوى</option>
<option value="3">الحملات الإعلانية</option>
<option value="4">الاستراتيجية والتخطيط التسويقي</option>
<option value="5">الهوية البصرية والتصميم</option>
<option value="6">التسويق عبر المؤثرين</option>
      </select>
    </div>

    <div className="form-group full-width">
      <label>تفاصيل المشروع</label>
      <textarea
      name="project_details"
        rows={5}
        placeholder="اكتب لنا نبذة عن مشروعك واحتياجاتك..."
      />
    </div>

    <button type="submit">إرسال الطلب</button>
  </form>
</section>
</section>
      <section className="contact" id="contact">
        <p className="eyebrow">لنعمل معاً</p>
        <h2 className="contact-title">فكرتك تستحق أن تظهر</h2>
        <a href="mailto:nasaq.marketing0@gmail.com">ابدأ مشروعك معنا</a>
        <p>
  <a href="mailto:nasaq.marketing0@gmail.com">
    nasaq.marketing0@gmail.com
  </a>
</p>
      </section>

      <footer>
        <div className="logo">NASAQ<span>.</span></div>
        <p>لكل فكرة نسق.</p>
        <small>© 2026 NASAQ. جميع الحقوق محفوظة.</small>
      </footer>

    </main>
  )
}

export default App
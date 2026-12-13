<div dir="rtl">

# ⏳ عدّاد نهاية السنة — Rexar Systems

عدّاد تنازلي حيّ لنهاية السنة بـ**أربعة أشكال**، و**خيط معلّق** تسحبه فتتغير ألوان الصفحة كلها بموجة لونية تنتشر من مكان الخيط.

<p align="center"><a href="https://rexarsystems.github.io/year-countdown/"><img src="2026.gif" alt="عرض متحرك لعدّاد نهاية السنة" width="528"></a></p>

### 👈 [جرّبه الآن: صفحة العرض الحية](https://rexarsystems.github.io/year-countdown/)

- ملف واحد `year-countdown.js` (نحو ٣٨ كيلوبايت)، **بلا أي مكتبة**.
- يعمل في أي موقع: HTML أو PHP أو Go أو Next.js أو WordPress أو Blogger.
- متجاوب مع الجوال، ويعمل للسنوات القادمة تلقائياً.

---

## 🎨 الأشكال الأربعة

| الشكل | القيمة | الفكرة |
|---|---|---|
| **الحلقة** | `ring` | أيام السنة كلها نقاط على حلقة مقسّمة بالشهور: الباهتة مضت، والبيضاء اليوم، والملوّنة ما تبقى. وحولها قوس يتقدم مع الوقت |
| **الرملية** | `hourglass` | ساعة رملية حقيقية: الرمل في الأعلى ما تبقى من السنة، ويتساقط حبة حبة |
| **المدّ** | `tide` | ماء متموّج يرتفع حتى يمتلئ مع نهاية السنة، والأرقام تنقلب ألوانها تحت سطح الماء |
| **الفسيفساء** | `mosaic` | تقويم السنة كاملاً مربعات صغيرة، وموجة ضوء تسري في الأيام المتبقية |

وفي كل الأشكال: الأيام والساعات والدقائق والثواني بأرقام تتدحرج، ونسبة ما انقضى من العام بسبع خانات عشرية تتغير كل لحظة. وعند وصول العد للصفر تتطاير النقاط وتظهر تهنئة بالعام الجديد.

## 🌈 خيط الألوان

خيط معلّق أعلى الصفحة مثل خيط المصباح:
- **اسحبه للأسفل وأفلته:** تنتشر الألوان الجديدة في الصفحة كلها على شكل دائرة تبدأ من الخيط.
- الخيط يتأرجح ويرتد بفيزياء حقيقية، والنقطة الملوّنة فيه تعرض **لون الدرجة التالية** قبل السحب.
- يمكن أيضاً الضغط عليه أو استخدام لوحة المفاتيح.
- يتذكر الموقع اختيار الزائر للألوان والشكل.

سبع درجات جاهزة: منتصف الليل، ورمال، وزمرّد، وشفق، وورق، ومحيط، وذهب.

---

## 🚀 الاستخدام

**التجربة الكاملة** (خيط الألوان + شريط اختيار الشكل):
```html
<script src="year-countdown.js" defer></script>

<yc-cord></yc-cord>
<year-countdown switcher></year-countdown>
```

**عدّاد فقط بشكل محدد:**
```html
<year-countdown variant="tide"></year-countdown>
```

للخط العربي الأجمل أضف خط Noto Kufi Arabic في صفحتك (اختياري):
```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;600;700;800&display=swap" rel="stylesheet">
```

## ⚙️ الخيارات

**`<year-countdown>`**

| الخاصية | الوظيفة | مثال |
|---|---|---|
| `variant` | الشكل: `ring` أو `hourglass` أو `tide` أو `mosaic` | `variant="hourglass"` |
| `switcher` | يُظهر شريط اختيار الشكل أسفل العدّاد | `switcher` |
| `target` | موعد انتهاء العد (الافتراضي: بداية السنة القادمة بتوقيت الزائر) | `target="2027-01-01T00:00:00+03:00"` |
| `done-text` | النص بعد انتهاء العد | `done-text="كل عام وأنتم بخير"` |

**`<yc-cord>`**

| الخاصية | الوظيفة | مثال |
|---|---|---|
| `length` | طول الخيط بالبكسل | `length="140"` |
| `--yc-cord-x` | بُعد الخيط عن طرف الصفحة (CSS) | `yc-cord{--yc-cord-x:40px}` |

## 🖌️ ألوانك الخاصة

العدّاد يقرأ ألوانه من متغيرات CSS، فيمكنك استخدامه **بدون الخيط** وبألوان موقعك:
```css
:root{
  --yc-bg:#0a0c16;        /* خلفية الصفحة */
  --yc-surface:#11152a;   /* خلفية العدّاد */
  --yc-fg:#eef0ff;        /* النص */
  --yc-muted:#7f86ad;     /* النص الثانوي */
  --yc-accent:#7b8cff;    /* اللون الأساسي */
  --yc-accent-2:#d3a8ff;  /* اللون الثاني في التدرج */
  --yc-font:'Cairo';      /* الخط */
}
year-countdown{max-width:420px}   /* الحجم */
```
ولتطبق الألوان على صفحتك أيضاً، استخدم نفس المتغيرات في تنسيقها، مثل `body{background:var(--yc-bg);color:var(--yc-fg)}`.

## 📡 الأحداث
```js
// عند انتهاء العد
document.querySelector('year-countdown').addEventListener('done', () => console.log('سنة جديدة! 🎉'));

// عند تغيير الألوان بالخيط
document.addEventListener('palettechange', e => console.log('الألوان الجديدة:', e.detail.name));
```

---

## 🧩 الدمج في اللغات والأنظمة

### PHP
```php
<script src="/year-countdown.js" defer></script>
<yc-cord></yc-cord>
<year-countdown switcher target="<?= date('Y') + 1 ?>-01-01T00:00:00+03:00"></year-countdown>
```

### Go
```go
http.Handle("/static/", http.StripPrefix("/static/", http.FileServer(http.Dir("static"))))
```
وفي القالب (`html/template`):
```html
<script src="/static/year-countdown.js" defer></script>
<yc-cord></yc-cord>
<year-countdown switcher></year-countdown>
```

### Next.js (App Router)
1. ضع `year-countdown.js` داخل مجلد `public/`.
2. أنشئ المكوّن `app/components/YearCountdown.tsx`:
```tsx
'use client';
import Script from 'next/script';

export default function YearCountdown({ variant }: { variant?: string }) {
  return (
    <>
      <Script src="/year-countdown.js" strategy="afterInteractive" />
      {/* @ts-expect-error: عنصر ويب مخصص */}
      <yc-cord />
      {/* @ts-expect-error: عنصر ويب مخصص */}
      <year-countdown variant={variant} switcher="" />
    </>
  );
}
```
3. استخدمه في أي صفحة: `<YearCountdown />`

### WordPress
أضف كتلة **HTML مخصص** في الصفحة، والصق:
```html
<script src="https://رابط-الملف/year-countdown.js" defer></script>
<year-countdown switcher></year-countdown>
```

### Blogger
من **التخطيط** أضف أداة **HTML/JavaScript**، والصق نفس الكود السابق.

> 💡 بعد رفع المشروع على GitHub يمكن استخدام الملف مباشرة من jsDelivr بدون استضافته:
> `https://cdn.jsdelivr.net/gh/rexarsystems/year-countdown@main/year-countdown.js`

---

## 🌐 التوافق
يعمل في المتصفحات الحديثة: Chrome وEdge وFirefox وSafari، على الكمبيوتر والجوال. موجة الألوان الدائرية تظهر في المتصفحات التي تدعم View Transitions، مثل Chrome وEdge وSafari 18، وفي غيرها تتغير الألوان مباشرة. ويحترم إعداد «تقليل الحركة» في الجهاز.

## 💬 الدعم
للأسئلة والاقتراحات: **[منتديات Rexar](https://forum.rexar.net/)**.

## 📄 الرخصة
MIT — استخدمه وعدّله بحرية، في المشاريع الشخصية والتجارية.

<p align="center">صُنع بـ ❤️ من <a href="https://rexar.net">Rexar Systems</a></p>

</div>

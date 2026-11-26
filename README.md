# جيمر نيوز — تحديثات الألعاب بالعربي

موقع عربي يجمع أخبار وتحديثات الألعاب في مكان واحد: كل تحديث له ملخص عربي، والنص الأصلي كامل، ونقاش بين اللاعبين.

> **الحالة:** المرحلة الأولى (الأساس) — الموقع يشتغل ببيانات تجريبية.

## الميزات

- **الرئيسية:** عرض متحرك لأكبر التحديثات، وشريط "عاجل" يمر باستمرار، وعدّاد تنازلي حي للتحديثات القادمة (يصير أحمر قبل الموعد بأقل من ٢٤ ساعة)
- **صور الألعاب الرسمية** من Steam (غلاف، صورة كبيرة، وشعار اللعبة)، مع صورة يدوية للألعاب اللي مو على Steam
- **شارات:** "جديد" لآخر ٦ ساعات، 🔥 للنقاشات الحارة، وتصنيف بالأيقونات (موسم جديد 🏆، توازن ⚖️، إصلاحات 🔧، توسعة 🗺️، فعالية 🎉)
- **حركات:** توهّج بلون اللعبة، وتكبير الصورة عند المرور، ودخول متتابع للبطاقات، وهياكل تحميل — وكلها تتوقف مع إعداد "تقليل الحركة"
- صفحة لكل لعبة فيها كل تحديثاتها بخط زمني
- صفحة لكل تحديث: ملخص عربي، والنص الأصلي، والتعليقات
- بحث بالاسم العربي أو الإنجليزي أو المختصر (مثل `cs2`)
- لوحة تحكم (عرض فقط حالياً)

## الأدوات

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 7 + SQLite · Vitest

## التشغيل محلياً

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma db seed
npm run dev
```

بعدها افتح http://localhost:3000. لوحة التحكم على `/admin`.

الاختبارات:

```bash
npm test
```

## المراحل

1. ✅ الأساس: قاعدة البيانات والصفحات ببيانات تجريبية
2. ⏳ سحب التحديثات تلقائياً من Steam
3. ⏳ الحسابات والتعليقات ومتابعة الألعاب
4. ⏳ لوحة تحكم كاملة (إضافة وتعديل ومراجعة)
5. ⏳ ملخصات عربية بالذكاء الاصطناعي

التصميم الكامل موجود في [`docs/design.md`](docs/design.md)، والرسم المبدئي في [`mockup/index.html`](mockup/index.html).

---

## English

**Gamer News** (جيمر نيوز) is an Arabic (RTL) gaming news site focused on game updates. Each update gets an Arabic summary, the original patch notes, and a comment thread. Steam updates will be fetched automatically, with manual entries for upcoming updates and non-Steam games.

Built with Next.js 16, TypeScript, Tailwind CSS 4, Prisma 7 (SQLite locally, PostgreSQL in production) and Vitest.

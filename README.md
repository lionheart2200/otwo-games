# otwo-games — ألعاب OTwo التعليمية

كل مجلّد = لعبة مستقلة تُفتح من الرابط:

    https://lionheart2200.github.io/otwo-games/<اسم_المجلد>/

| المجلّد | اللعبة | ملف بيانات قابل للتعديل |
|---|---|---|
| elements_puzzle | ترتيب العناصر | elements_puzzle/data.js |
| periodic_challenge | تحدّي الجدول الدوري | periodic_challenge/data.js |
| chemistry_snake | الكيمياء والثعبان | chemistry_snake/data.js |
| gas_simulation | محاكاة الغاز | — |
| salt_lab | مختبر الأملاح | salt_lab/data.js |
| loshatelie | مبدأ لوشاتيليه | loshatelie/data.js |
| orbital_bonds | الأفلاك الجزيئية | orbital_bonds/data.js |
| acid_base | الأحماض والقواعد | acid_base/data.js |
| elements_compare | مقارنة العناصر | elements_compare/data.js |
| crossword | كلمات متقاطعة | crossword/data.js |

## مهم
- **لا تغيّر أسماء المجلّدات**: التطبيق يفتح الألعاب القديمة بهذه الأسماء.
- مجلّد `shared` مشترك بين كل الألعاب (الألوان، الأصوات، الأزرار) — لا تحذفه.
- لتعديل بيانات لعبة: افتح ملف `data.js` من موقع GitHub، اضغط القلم ✏️، عدّل، ثم Commit.
- `tools/export.html`: ينزّل بياناتك القديمة من Firebase كملفات `data.js` جاهزة (مرة واحدة عند النقل).

## إضافة لعبة جديدة
1. أنشئ مجلّداً جديداً فيه `index.html` (يمكن نسخ لعبة موجودة كقالب).
2. في التطبيق: لوحة الأدمن ← المحتوى ← المكتبة ← عنصر جديد ← النوع «لعبة» ← الصق الرابط واختر الصف والفصل.

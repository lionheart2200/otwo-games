/* عناصر لعبة ترتيب العناصر (بالترتيب، من 1 إلى 24).
   look: شكل البلاطة — gas غاز متوهج · metal فلز مصقول · crystal بلوري · graphite جرافيت
   tint: لون المادة — cat: عائلة العنصر — fact: المعلومة التي تظهر عند تحريك البلاطة (يمكن تعديلها) */
window.OTWO_DATA = { elements: [
  { z: 1, sym: 'H', name: 'هيدروجين', cat: 'nonmetal', look: 'gas', tint: '#d6457f', fact: 'غاز عديم اللون، وهو أخف العناصر.' },
  { z: 2, sym: 'He', name: 'هيليوم', cat: 'noble', look: 'gas', tint: '#e2844a', fact: 'غاز نبيل تُملأ به البالونات.' },
  { z: 3, sym: 'Li', name: 'ليثيوم', cat: 'alkali', look: 'metal', tint: '#c3c7cb', fact: 'أخف الفلزات، ويدخل في البطاريات.' },
  { z: 4, sym: 'Be', name: 'بريليوم', cat: 'alkaline', look: 'metal', tint: '#a4aaae', fact: 'فلز خفيف وصلب، ومركباته سامة.' },
  { z: 5, sym: 'B', name: 'بورون', cat: 'metalloid', look: 'crystal', tint: '#4a3a34', fact: 'يدخل في صناعة الزجاج المقاوم للحرارة.' },
  { z: 6, sym: 'C', name: 'كربون', cat: 'nonmetal', look: 'graphite', tint: '#2c3034', fact: 'أساس المركبات العضوية، ومنه الجرافيت والألماس.' },
  { z: 7, sym: 'N', name: 'نيتروجين', cat: 'nonmetal', look: 'gas', tint: '#8a4fc4', fact: 'يشكّل نحو 78% من الهواء الجوي.' },
  { z: 8, sym: 'O', name: 'أكسجين', cat: 'nonmetal', look: 'gas', tint: '#4b8fd0', fact: 'غاز ضروري للتنفس والاحتراق.' },
  { z: 9, sym: 'F', name: 'فلور', cat: 'nonmetal', look: 'gas', tint: '#a89a2e', fact: 'أعلى العناصر في السالبية الكهربائية.' },
  { z: 10, sym: 'Ne', name: 'نيون', cat: 'noble', look: 'gas', tint: '#f04a22', fact: 'غاز نبيل يتوهج بلون أحمر برتقالي في المصابيح.' },
  { z: 11, sym: 'Na', name: 'صوديوم', cat: 'alkali', look: 'metal', tint: '#d6d0c2', fact: 'فلز لين يتفاعل بشدة مع الماء.' },
  { z: 12, sym: 'Mg', name: 'مغنيسيوم', cat: 'alkaline', look: 'metal', tint: '#bfc6c8', fact: 'يحترق بلهب أبيض ساطع.' },
  { z: 13, sym: 'Al', name: 'ألومنيوم', cat: 'metal', look: 'metal', tint: '#dbe1e6', fact: 'فلز خفيف يقاوم التآكل.' },
  { z: 14, sym: 'Si', name: 'سيليكون', cat: 'metalloid', look: 'crystal', tint: '#46566b', fact: 'شبه فلز أساسي في صناعة الإلكترونيات.' },
  { z: 15, sym: 'P', name: 'فسفور', cat: 'nonmetal', look: 'crystal', tint: '#a5301f', fact: 'من أشكاله الأبيض والأحمر، ويدخل في الأسمدة.' },
  { z: 16, sym: 'S', name: 'كبريت', cat: 'nonmetal', look: 'crystal', tint: '#f3cf2a', fact: 'لا فلز صلب أصفر اللون.' },
  { z: 17, sym: 'Cl', name: 'كلور', cat: 'nonmetal', look: 'gas', tint: '#6f9e2a', fact: 'غاز أصفر مخضر يُستخدم في تعقيم الماء.' },
  { z: 18, sym: 'Ar', name: 'أرجون', cat: 'noble', look: 'gas', tint: '#5a55d8', fact: 'غاز نبيل يُستخدم في اللحام والمصابيح.' },
  { z: 19, sym: 'K', name: 'بوتاسيوم', cat: 'alkali', look: 'metal', tint: '#c4c8d6', fact: 'فلز لين يعطي لهبًا بنفسجيًا.' },
  { z: 20, sym: 'Ca', name: 'كالسيوم', cat: 'alkaline', look: 'metal', tint: '#d2ccb4', fact: 'يدخل في تركيب العظام والأسنان.' },
  { z: 21, sym: 'Sc', name: 'سكانديوم', cat: 'metal', look: 'metal', tint: '#d8c9bd', fact: 'فلز خفيف يقوّي سبائك الألومنيوم.' },
  { z: 22, sym: 'Ti', name: 'تيتانيوم', cat: 'metal', look: 'metal', tint: '#a7a9ad', fact: 'قوي وخفيف، ويُستخدم في الطائرات.' },
  { z: 23, sym: 'V', name: 'فاناديوم', cat: 'metal', look: 'metal', tint: '#a5b4c2', fact: 'يُضاف إلى الفولاذ فيزيد صلابته.' },
  { z: 24, sym: 'Cr', name: 'كروم', cat: 'metal', look: 'metal', tint: '#cfdeea', fact: 'فلز لامع تُطلى به المعادن لحمايتها.' },
] };

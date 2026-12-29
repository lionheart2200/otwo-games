/* بيانات لعبة مقارنة العناصر — عدّل هذا الملف لإضافة عناصر أو تصحيح قيم.
   atomicRadius: نصف القطر الذري (pm) — ionizationEnergy: طاقة التأيّن (kJ/mol)
   electronAffinity: الميل الإلكتروني (kJ/mol) — electronegativity: السالبية الكهربائية
   القيمة 0 تعني "لا توجد قيمة موجبة" وتظهر كشرطة.
   category: "metal" ، "metalloid" ، "nonmetal" ، "halogen" ، "noble gas" */
window.OTWO_DATA = {
  elements: [
    {"symbol": "H", "name": "Hydrogen", "atomicNumber": 1, "period": 1, "group": 1, "atomicRadius": 53, "ionizationEnergy": 1312, "electronAffinity": 73, "electronegativity": 2.2, "category": "nonmetal", "nameAr": "هيدروجين"},
    {"symbol": "He", "name": "Helium", "atomicNumber": 2, "period": 1, "group": 18, "atomicRadius": 31, "ionizationEnergy": 2372, "electronAffinity": 0, "electronegativity": 0, "category": "noble gas", "nameAr": "هيليوم"},
    {"symbol": "Li", "name": "Lithium", "atomicNumber": 3, "period": 2, "group": 1, "atomicRadius": 167, "ionizationEnergy": 520, "electronAffinity": 60, "electronegativity": 0.98, "category": "metal", "nameAr": "ليثيوم"},
    {"symbol": "Be", "name": "Beryllium", "atomicNumber": 4, "period": 2, "group": 2, "atomicRadius": 112, "ionizationEnergy": 899, "electronAffinity": 0, "electronegativity": 1.57, "category": "metal", "nameAr": "بريليوم"},
    {"symbol": "B", "name": "Boron", "atomicNumber": 5, "period": 2, "group": 13, "atomicRadius": 87, "ionizationEnergy": 801, "electronAffinity": 27, "electronegativity": 2.04, "category": "metalloid", "nameAr": "بورون"},
    {"symbol": "C", "name": "Carbon", "atomicNumber": 6, "period": 2, "group": 14, "atomicRadius": 67, "ionizationEnergy": 1086, "electronAffinity": 122, "electronegativity": 2.55, "category": "nonmetal", "nameAr": "كربون"},
    {"symbol": "N", "name": "Nitrogen", "atomicNumber": 7, "period": 2, "group": 15, "atomicRadius": 56, "ionizationEnergy": 1402, "electronAffinity": 0, "electronegativity": 3.04, "category": "nonmetal", "nameAr": "نيتروجين"},
    {"symbol": "O", "name": "Oxygen", "atomicNumber": 8, "period": 2, "group": 16, "atomicRadius": 48, "ionizationEnergy": 1314, "electronAffinity": 141, "electronegativity": 3.44, "category": "nonmetal", "nameAr": "أكسجين"},
    {"symbol": "F", "name": "Fluorine", "atomicNumber": 9, "period": 2, "group": 17, "atomicRadius": 42, "ionizationEnergy": 1681, "electronAffinity": 328, "electronegativity": 3.98, "category": "halogen", "nameAr": "فلور"},
    {"symbol": "Ne", "name": "Neon", "atomicNumber": 10, "period": 2, "group": 18, "atomicRadius": 38, "ionizationEnergy": 2081, "electronAffinity": 0, "electronegativity": 0, "category": "noble gas", "nameAr": "نيون"},
    {"symbol": "Na", "name": "Sodium", "atomicNumber": 11, "period": 3, "group": 1, "atomicRadius": 190, "ionizationEnergy": 496, "electronAffinity": 53, "electronegativity": 0.93, "category": "metal", "nameAr": "صوديوم"},
    {"symbol": "Mg", "name": "Magnesium", "atomicNumber": 12, "period": 3, "group": 2, "atomicRadius": 145, "ionizationEnergy": 738, "electronAffinity": 0, "electronegativity": 1.31, "category": "metal", "nameAr": "مغنيسيوم"},
    {"symbol": "Al", "name": "Aluminium", "atomicNumber": 13, "period": 3, "group": 13, "atomicRadius": 118, "ionizationEnergy": 578, "electronAffinity": 42, "electronegativity": 1.61, "category": "metal", "nameAr": "ألومنيوم"},
    {"symbol": "Si", "name": "Silicon", "atomicNumber": 14, "period": 3, "group": 14, "atomicRadius": 111, "ionizationEnergy": 787, "electronAffinity": 134, "electronegativity": 1.9, "category": "metalloid", "nameAr": "سيليكون"},
    {"symbol": "P", "name": "Phosphorus", "atomicNumber": 15, "period": 3, "group": 15, "atomicRadius": 98, "ionizationEnergy": 1012, "electronAffinity": 72, "electronegativity": 2.19, "category": "nonmetal", "nameAr": "فوسفور"},
    {"symbol": "S", "name": "Sulfur", "atomicNumber": 16, "period": 3, "group": 16, "atomicRadius": 88, "ionizationEnergy": 1000, "electronAffinity": 200, "electronegativity": 2.58, "category": "nonmetal", "nameAr": "كبريت"},
    {"symbol": "Cl", "name": "Chlorine", "atomicNumber": 17, "period": 3, "group": 17, "atomicRadius": 79, "ionizationEnergy": 1251, "electronAffinity": 349, "electronegativity": 3.16, "category": "halogen", "nameAr": "كلور"},
    {"symbol": "Ar", "name": "Argon", "atomicNumber": 18, "period": 3, "group": 18, "atomicRadius": 71, "ionizationEnergy": 1521, "electronAffinity": 0, "electronegativity": 0, "category": "noble gas", "nameAr": "أرجون"},
    {"symbol": "K", "name": "Potassium", "atomicNumber": 19, "period": 4, "group": 1, "atomicRadius": 243, "ionizationEnergy": 419, "electronAffinity": 48, "electronegativity": 0.82, "category": "metal", "nameAr": "بوتاسيوم"},
    {"symbol": "Ca", "name": "Calcium", "atomicNumber": 20, "period": 4, "group": 2, "atomicRadius": 194, "ionizationEnergy": 590, "electronAffinity": 2, "electronegativity": 1.0, "category": "metal", "nameAr": "كالسيوم"},
    {"symbol": "Fe", "name": "Iron", "atomicNumber": 26, "period": 4, "group": 8, "atomicRadius": 156, "ionizationEnergy": 762, "electronAffinity": 15, "electronegativity": 1.83, "category": "metal", "nameAr": "حديد"},
    {"symbol": "Cu", "name": "Copper", "atomicNumber": 29, "period": 4, "group": 11, "atomicRadius": 145, "ionizationEnergy": 745, "electronAffinity": 118, "electronegativity": 1.9, "category": "metal", "nameAr": "نحاس"},
    {"symbol": "Zn", "name": "Zinc", "atomicNumber": 30, "period": 4, "group": 12, "atomicRadius": 142, "ionizationEnergy": 906, "electronAffinity": 0, "electronegativity": 1.65, "category": "metal", "nameAr": "زنك"},
    {"symbol": "Br", "name": "Bromine", "atomicNumber": 35, "period": 4, "group": 17, "atomicRadius": 94, "ionizationEnergy": 1140, "electronAffinity": 325, "electronegativity": 2.96, "category": "halogen", "nameAr": "بروم"},
    {"symbol": "Kr", "name": "Krypton", "atomicNumber": 36, "period": 4, "group": 18, "atomicRadius": 88, "ionizationEnergy": 1351, "electronAffinity": 0, "electronegativity": 3.0, "category": "noble gas", "nameAr": "كريبتون"},
    {"symbol": "Ag", "name": "Silver", "atomicNumber": 47, "period": 5, "group": 11, "atomicRadius": 165, "ionizationEnergy": 731, "electronAffinity": 126, "electronegativity": 1.93, "category": "metal", "nameAr": "فضة"},
    {"symbol": "I", "name": "Iodine", "atomicNumber": 53, "period": 5, "group": 17, "atomicRadius": 115, "ionizationEnergy": 1008, "electronAffinity": 295, "electronegativity": 2.66, "category": "halogen", "nameAr": "يود"},
    {"symbol": "Xe", "name": "Xenon", "atomicNumber": 54, "period": 5, "group": 18, "atomicRadius": 108, "ionizationEnergy": 1170, "electronAffinity": 0, "electronegativity": 2.6, "category": "noble gas", "nameAr": "زينون"},
    {"symbol": "Au", "name": "Gold", "atomicNumber": 79, "period": 6, "group": 11, "atomicRadius": 174, "ionizationEnergy": 890, "electronAffinity": 223, "electronegativity": 2.54, "category": "metal", "nameAr": "ذهب"},
    {"symbol": "Hg", "name": "Mercury", "atomicNumber": 80, "period": 6, "group": 12, "atomicRadius": 171, "ionizationEnergy": 1007, "electronAffinity": 0, "electronegativity": 2.0, "category": "metal", "nameAr": "زئبق"}
  ],
};

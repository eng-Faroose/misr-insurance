// Generates samples/wheelers-sample.xlsx and samples/juniors-sample.xlsx
// Run with: npm run samples   (the same files are also downloadable from /api/samples/<class>)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const outDir = path.join(process.cwd(), 'samples');
fs.mkdirSync(outDir, { recursive: true });

const classes = {
  wheelers: {
    className: 'Wheelers',
    headers: [
      'م', 'الرقم القومي', 'رقم الجلوس', 'الاسم', 'Class', 'اللغة العربية', 'English', 'Math',
      'Investment', 'الدراسات', 'المجموع', 'النسبة المئوية', 'التربية الدينية',
    ],
    subjects: [
      { header: 'اللغة العربية', key: 'arabic', max: 5, counted: true },
      { header: 'English', key: 'english', max: 5, counted: true },
      { header: 'Math', key: 'math', max: 5, counted: true },
      { header: 'Investment', key: 'investment', max: 4, counted: true },
      { header: 'الدراسات', key: 'studies', max: 2, counted: true },
      { header: 'التربية الدينية', key: 'religion', max: 2, counted: false },
    ],
    students: [
      {
        nationalId: '30101011234567', seat: '1001', name: 'أحمد محمد علي', section: 'W4',
        marks: { arabic: 4.5, english: 4, math: 5, investment: 3.5, studies: 2, religion: 1.5 },
      },
      {
        nationalId: '30102021234568', seat: '1002', name: 'سارة خالد حسن', section: 'W1',
        marks: { arabic: 4, english: 3.5, math: 4.5, investment: 4, studies: 2, religion: 2 },
      },
      {
        nationalId: '30103031234569', seat: '1003', name: 'يوسف إبراهيم سالم', section: 'W3',
        marks: { arabic: 5, english: 5, math: 4, investment: null, studies: 2, religion: null },
      },
    ],
  },
  juniors: {
    className: 'Juniors',
    headers: [
      'م', 'الرقم القومي', 'رقم الجلوس', 'الاسم', 'Class', 'اللغة العربية', 'English', 'Math',
      'Financial', 'المجموع', 'النسبة المئوية', 'التربية الدينية', 'Pro & AI', 'التربية الوطنية',
    ],
    subjects: [
      { header: 'اللغة العربية', key: 'arabic', max: 10, counted: true },
      { header: 'English', key: 'english', max: 10, counted: true },
      { header: 'Math', key: 'math', max: 10, counted: true },
      { header: 'Financial', key: 'financial', max: 8, counted: true },
      { header: 'التربية الدينية', key: 'religion', max: 4, counted: false },
      { header: 'Pro & AI', key: 'pro_ai', max: 20, counted: false },
      { header: 'التربية الوطنية', key: 'national_education', max: 4, counted: false },
    ],
    students: [
      {
        nationalId: '30201011234561', seat: '2001', name: 'مريم عادل محمود', section: 'J4',
        marks: { arabic: 9, english: 8.5, math: 10, financial: 7, religion: 3.5, pro_ai: 18, national_education: 4 },
      },
      {
        nationalId: '30202021234562', seat: '2002', name: 'عمر طارق فؤاد', section: 'J1',
        marks: { arabic: 10, english: 9, math: 9.5, financial: 8, religion: null, pro_ai: null, national_education: 3.5 },
      },
      {
        nationalId: '30203031234563', seat: '2003', name: 'نور الهدى سمير', section: 'J3',
        marks: { arabic: 8, english: 7, math: 8.5, financial: null, religion: 4, pro_ai: 15, national_education: 4 },
      },
    ],
  },
};

for (const [classKey, def] of Object.entries(classes)) {
  const maxSum = def.subjects.filter((s) => s.counted).reduce((sum, s) => sum + s.max, 0);
  const aoa = [def.headers];
  def.students.forEach((student, index) => {
    const cells = {
      'م': index + 1,
      'الرقم القومي': student.nationalId,
      'رقم الجلوس': student.seat,
      'الاسم': student.name,
      'Class': student.section,
    };
    let total = 0;
    for (const subject of def.subjects) {
      const value = student.marks[subject.key];
      cells[subject.header] = typeof value === 'number' ? value : null;
      if (subject.counted && typeof value === 'number') total += value;
    }
    cells['المجموع'] = total;
    cells['النسبة المئوية'] = Number(((total / maxSum) * 100).toFixed(2));
    aoa.push(def.headers.map((header) => (header in cells ? cells[header] : null)));
  });

  const sheet = XLSX.utils.aoa_to_sheet(aoa);
  sheet['!cols'] = def.headers.map((header) => ({ wch: Math.max(12, header.length + 4) }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, classKey);
  workbook.Workbook = { Views: [{ RTL: true }] };
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  const file = path.join(outDir, `${classKey}-sample.xlsx`);
  fs.writeFileSync(file, buffer);
  console.log(`wrote ${file}`);
}

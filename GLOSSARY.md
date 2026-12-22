# School Results — Domain Glossary

Bilingual results portal for Misr Insurance / مصر التأمين. One public lookup page and one admin area for two classes.

## Language

**Class** (track):
One of the two student tracks: `wheelers` (الويلرز) or `juniors` (الجونيورز). Each class owns its own subject list and maxima. The Excel `Class` column does not hold this value; it holds the Section.
_Avoid_: Group, category, section

**Section**:
The student's classroom code inside a track: `W1`–`W4` for Wheelers, `J1`–`J4` for Juniors. Read from the Excel `Class` column and shown with the track on the result page (`الويلرز — W4`).
_Avoid_: Group, room

**Subject**:
A markable item that belongs to exactly one class, with an Arabic name, an English name, and a maximum mark.
_Avoid_: Course, module

**Core Subject**:
A subject whose mark counts toward the total and percentage.
_Avoid_: Main subject, mandatory subject

**Non-added Subject**:
A subject shown on the result page separately, never counted in the total or percentage. A non-added subject with no recorded mark is not shown at all.
_Avoid_: Optional subject, elective

**Exam Session**:
A combination of class, term, and exam name, with a student-visible label in Arabic and English. Every Student Result belongs to exactly one Exam Session.
_Avoid_: Exam, test, sitting

**Student Result**:
One student's row in one Exam Session: national ID, seat number, name, class, and a mark per Subject.
_Avoid_: Record, score row

**Upload Batch**:
The set of Student Results created by one confirmed Excel import, tied to the original file. Deleting a batch removes only that batch's results and file.
_Avoid_: Upload, file, import

**Counted Total**:
The sum of recorded Core Subject marks. Always computed by the app, never taken from the sheet. Shown as `total/max` (e.g. `19/21` for Wheelers, `34.5/38` for Juniors).
_Avoid_: Sheet total, sum

**Percentage**:
Counted Total divided by the sum of the class's Core Subject maxima, times 100, shown with two decimals. Recomputed whenever a maximum changes.
_Avoid_: Ratio, grade

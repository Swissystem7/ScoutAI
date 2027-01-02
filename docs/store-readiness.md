# מוכנות לחנות — ScoutAI

רענון של בדיקת המוכנות מ־2.1.2027, על master נקי (`2f16416`). שום קוד לא שונה ברענון הזה. השינוי המרכזי מאז הבדיקה הקודמת: רשומת ה־assetlinks ל־ScoutAI קיימת עכשיו בקובץ החי, ומסמכי החנות הושלמו.

| בדיקה | תוצאה |
|---|---|
| פרויקט TWA | יש — `android/twa-manifest.json` (Bubblewrap). פרויקט האנדרואיד שנוצר ממנו וה־keystore אינם ב־repo |
| שם חבילה | `com.swissystem.scoutai` (מתוך twa-manifest) |
| גרסה / versionCode | appVersion ‏`"1"` / appVersionCode ‏`1` |
| webManifestUrl | `https://swissystem7.github.io/ScoutAI/manifest.webmanifest` — מצביע נכון על המאניפסט החי |
| host / startUrl | `swissystem7.github.io` / `/ScoutAI/index.html` |
| מפתח חתימה ב־twa-manifest | `signingKey` מצביע על `./android.keystore` מקומי (alias ‏`scoutai`) — קובץ ה־keystore לא ב־repo; שדה `fingerprints` ריק |
| מאניפסט ווב | `manifest.webmanifest` — העותק החי זהה לעותק ב־repo |
| אייקונים | 192/512/maskable-512 — PNG אמיתיים במידות המדויקות שהמאניפסט מצהיר עליהן |
| Service worker | `sw.js` (‏`scoutai-v1`, זהה לחי) — **אין precache בזמן התקנה, לפי תכנון**: שמירה ב־cache בזמן ריצה בלבד (עמודים וקוד network-first, תמונות cache-first). אופליין עובד רק לעמודים שכבר ביקרו בהם. מטפל fetch קיים |
| עמוד פרטיות | `privacy.html` קיים, מקושר מ־index.html, וחי (200) |
| מסמכי חנות | הושלמו — `docs/store-listing.md` (‏#440) ו־`docs/play-submission.md` (‏#441) מוזגו ל־master. אימייל איש הקשר במסמך ההגשה: aviran2606@gmail.com. נכסי הגרפיקה של החנות (PR #433) עדיין פתוחים וממתינים לסקירת הבעלים |
| assetlinks | **קיים** — בקובץ החי `swissystem7.github.io/.well-known/assetlinks.json` יש רשומה ל־`com.swissystem.scoutai` עם טביעת מפתח ההעלאה המשותף (`95:A9:71:14:…:E3:CB`), אחת מ־12 רשומות (נבדק 2.1.2027). בבדיקה הקודמת הרשומה חסרה — החסם הזה הוסר. נשארה הערת אימות לבעלים, בסעיף החסמים |
| AAB | **לא נבנה** — אין AAB ל־ScoutAI. פרויקט האנדרואיד וה־keystore אינם ב־repo (חסם 1) |
| סוויטת בדיקות | `npm test` (node --test) — **1,019 עוברות / 0 נכשלות** על master נקי (נמדד שוב ברענון הזה) |
| check:style | `biome check` — נופל על master נקי, בדיוק כמו בבדיקה הקודמת (נמדד שוב): 2 שגיאות deserialize בקובץ `biome.json` עצמו ($schema מצביע על 2.6.7, ה־CLI המותקן 2.6.11) + 465 אזהרות. לא שער ב־CI — validate.yml מריץ רק `npm test` |

## חסמים ומה שנשאר לבעלים

1. **פרויקט האנדרואיד וה־keystore לא ב־repo.** ב־`android/` יש רק `twa-manifest.json` ו־README — אי אפשר לבנות AAB מה־repo לבדו; צריך את סביבת הבנייה ואת ה־keystore מהמקום שבו נבנה במקור.
2. **אימות טביעת ה־assetlinks מול מפתח החתימה בפועל.** הרשומה החיה נושאת את טביעת מפתח ההעלאה המשותף, בעוד ה־twa-manifest מצביע על keystore עצמאי של ScoutAI. לפני הגשה יש לוודא שהרשומה תואמת את המפתח שיחתום בפועל — ואם Play App Signing חותם מחדש, לעדכן אותה לטביעת ה־SHA-256 מ־Play Console → App integrity אחרי ההעלאה הראשונה. **נדרש מאבירן** — לא הומצאה ולא שונתה שום טביעה ברענון הזה.
3. **נכסי הגרפיקה של החנות** — PR #433 פתוח וממתין לסקירת הבעלים.
4. **ההגשה עצמה** — בניית ה־AAB, 12 בודקי הטסט הסגור וההגשה ב־Play Console הם פעולות בעלים, לפי `docs/play-submission.md`.

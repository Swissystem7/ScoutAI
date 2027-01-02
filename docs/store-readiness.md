# מוכנות לחנות — ScoutAI

בדיקת מוכנות בלבד, 2.1.2027, על master נקי (`1b798fc`). שום קוד לא שונה בבדיקה הזו.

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
| assetlinks | **חסם** — אין רשומה ל־`com.swissystem.scoutai` בקובץ החי (נבדק 2.1.2027; 11 רשומות אחרות קיימות) |
| סוויטת בדיקות | `npm test` (node --test) — **1,019 עוברות / 0 נכשלות** על master נקי |
| check:style | `biome check` — נופל על master נקי: 2 שגיאות deserialize בקובץ `biome.json` עצמו ($schema מצביע על 2.6.7, ה־CLI המותקן 2.6.11) + 465 אזהרות. לא שער ב־CI — validate.yml מריץ רק `npm test` |

## חסמים

1. **אין רשומת assetlinks ל־ScoutAI.** הקובץ החי ב־`swissystem7.github.io/.well-known/assetlinks.json` לא כולל את `com.swissystem.scoutai`, ולכן ה־TWA ייפתח כ־Custom Tab ולא כאפליקציה מלאה. פתיחה: הוספת רשומה ב־repo השורש. שים לב: ה־twa-manifest מצביע על keystore עצמאי של ScoutAI, לא על מפתח ההעלאה המשותף ששאר הרשומות נושאות — הטביעה שתירשם חייבת להיות של המפתח שיחתום בפועל (ואם Play App Signing חותם מחדש — של מפתח החתימה של Play, מ־Play Console).
2. **פרויקט האנדרואיד וה־keystore לא ב־repo.** ב־`android/` יש רק `twa-manifest.json` ו־README — אי אפשר לבנות AAB מה־repo לבדו; צריך את סביבת הבנייה ואת ה־keystore מהמקום שבו נבנה במקור.

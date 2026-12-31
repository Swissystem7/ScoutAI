# ScoutAI — שחרור ל־Play: חמשת הצעדים של אבירן

האפליקציה היא PWA ‏(manifest.webmanifest + ‏sw.js) על GitHub Pages; עד היום לא הייתה לה שום אריזת Android — לא TWA, לא Capacitor, לא applicationId בקוד. המניפסט ב־`android/twa-manifest.json` הוכן במשימת ה־readiness הזו: שם החבילה בו **אושר על ידי אבירן ב־2026-12-31**, לא נבנה ממנו כלום, ואין בריפו מפתח חתימה ואין AAB בנוי. אין בריפו גם חבילת חנות (רישום ומדיניות) — היא לא נכתבת כאן: ScoutAI הוא כלי לימוד בדפדפן לבניית מדד כדורגל שקוף על StatsBomb Open Data — לא סקאוטינג ולא AI, כפי שהעמודים שלו עצמו אומרים — וכל תיאור חנות ינוסח רק בניסוח שיאושר מראש. המסמך הזה הוא רק החוליה שבין האריזה לחשבון.

## חמשת הצעדים (כל אחד עושה אבירן בעצמו ב־Play Console)

1. **אימות זהות** — ב־Play Console, עם מסמך מזהה אישי. אין מה להעתיק מהקוד. **שאלה:** האם כבר בוצע לחשבון הזה?
2. **אימות מכשיר** — אימות טלפון/Android לפי מה שה־Console מבקש באותו רגע. אין מה להעתיק מהקוד. **שאלה:** האם כבר בוצע?
3. **הפעלת Play App Signing** — מופעל עם העלאת ה־AAB הראשונה (צעד 5): ה־Console מציע להפעיל אותו שם. אחרי ההפעלה מעתיקים את טביעת ה־SHA-256 מ־Release ← Setup ← App integrity ← Play app signing, ומדביקים אותה **בריפו השורש** (Swissystem7.github.io), בקובץ `apps/assetlinks.config.json`, ברשומה של scoutai, בשדה `sha256Fingerprint`. עד אז הרשומה pending: המחולל בשורש מדלג עליה ובדיקת ה־GATE שם נשארת אדומה — בכוונה.
4. **12 בודקים ל־Closed test** — ‏Testing ← Closed testing: יוצרים רשימת בודקים ומדביקים את כתובות האימייל שאבירן מספק. **שאלה:** מהי רשימת האימיילים? (לא קיימת בקוד; צריך 12 לפחות.) בחשבון אישי חדש ה־closed test הוא גם תנאי ל־Production: 12 בודקים ל־14 יום, לפי הכלל שה־Console מציג לסוג החשבון.
5. **העלאת ה־AAB** — ‏Release ← Closed testing (קודם; ל־Production רק אחרי ה־closed test): מעלים את קובץ ה־AAB שהאריזה (Bubblewrap מהמניפסט שב־`android/`) תבנה על המכונה של אבירן. שם החבילה **אושר: `com.swissystem.scoutai`** (אבירן, 2026-12-31) — רשום ב־`android/twa-manifest.json`. שם החבילה קבוע מרגע יצירת האפליקציה ב־Console — לא משנים אותו אחר כך.

## איפה קובץ ה־assetlinks חייב לשבת

Digital Asset Links נבדק מול **שורש הדומיין**: ‏`https://swissystem7.github.io/.well-known/assetlinks.json`. האתר של ScoutAI יושב בנתיב פרויקט (`/ScoutAI/`), וקובץ בתוך הריפו הזה **לא** יאומת משם. הקובץ חי בריפו **Swissystem7/swissystem7.github.io** ונבנה שם מקונפיג:

1. `apps/assetlinks.config.json` בריפו השורש — רשומה לכל אפליקציה (`app`, ‏`packageName`, ‏`sha256Fingerprint`). של TrainerHub ושל MelodyMath כבר שם; של ScoutAI נוספת באותו קונפיג עם שם החבילה המאושר, והטביעה נכנסת אליה בצעד 3.
2. `node tools/build-assetlinks.js` שם — בונה את `.well-known/assetlinks.json` מכל הרשומות המושלמות. רשומה פגומה = שגיאה קשה, לא נכתב כלום.
3. **אפליקציה נוספת:** מוסיפים רשומה נוספת באותו קונפיג (שם חבילה + הטביעה שלה), מריצים שוב את המחולל, ועושים commit לקונפיג ולפלט יחד. קובץ אחד בשורש משרת את כל האפליקציות של הדומיין.

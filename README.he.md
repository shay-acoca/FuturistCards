<div dir="rtl">

# FuturistCards

[English](README.md) · [Français](README.fr.md) · **עברית**

[![CI](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml)

כרטיסי ביקור דיגיטליים שמעוצבים בסטודיו תלת־ממד חי, משותפים בקישור או בקוד QR, ונשמרים באנשי הקשר של הטלפון בנגיעה אחת.

**דמו חי:** https://futuristcards-web.onrender.com (אתר סטטי, זמין תמיד). פתחו את ה-**Studio**, עצבו כרטיס ולחצו על **Publish**: אין צורך בהרשמה.
**API:** https://futuristcards.onrender.com/api/health (שרת חינמי: הקריאה הראשונה עשויה לקחת עד דקה)

## למה בניתי את זה

זה היה פרויקט הגמר שלי בקורס Full Stack של HackerU (ספטמבר 2025 עד ינואר 2026). בדצמבר 2026 הוא עבר ביקורת ונבנה מחדש כגרסה 2, כי ל-API הראשון היו בעיות אבטחה רציניות: חשבון דמו משותף שכל אחד יכול היה למחוק, ובדיקות בעלות חסרות.

## יכולות עיקריות

- **סטודיו תלת־ממד**: שישה חומרים לכרטיס, צבע הדגשה, גופנים ופריסות, עם תצוגה חיה שנוטה לכיוון הסמן ומתהפכת כדי להראות את קוד ה-QR.
- **שיתוף**: קישור שאי אפשר לנחש לכל כרטיס, קוד QR ‏(הורדה כ-SVG), קובץ vCard, ייצוא PNG ותפריט השיתוף של הטלפון.
- **דמו בלי הרשמה**: כל מבקר מקבל ארגז חול פרטי, שנמחק אחרי 24 שעות בעזרת אינדקס TTL של MongoDB.
- **חשבונות**: לוח בקרה לעריכה, שכפול ומחיקה של כרטיסים, הגדרות נראות, מונה צפיות.
- עובד גם כשה-API החינמי ישן: כרטיסי הדוגמה מגיעים עם האפליקציה, והטיוטות נשמרות במכשיר.
- אנגלית, צרפתית ועברית (מימין לשמאל), נגיש למקלדת ולקורא מסך.

## טכנולוגיות

React 19, ‏Vite, ‏React Router 7, ‏Tailwind CSS, ‏Framer Motion, ‏Zustand · ‏Node.js 22, ‏Express 4, ‏Mongoose 8, ‏Joi, ‏JWT, ‏bcrypt, ‏Helmet, ‏express-rate-limit · ‏MongoDB Atlas · ‏Jest + Supertest, ‏Vitest, ‏Playwright · ‏GitHub Actions, ‏Render.

## איך זה עובד

- הכרטיס בנוי ב-HTML, לא ב-WebGL: הטקסט נשאר חד וניתן לבחירה. העומק מגיע מפרספקטיבה של CSS ומסיבוב עם אנימציית קפיץ.
- האימות נמצא במקום אחד בכל צד: ‏Joi ב-API, שמסיר שדות לא מוכרים, ואותם חוקים ב-`frontend/src/lib/validate.js`.
- `npm run build:static` כותב עמוד לכל נתיב מוכר וקובץ `404.html` שמעלה את האפליקציה לכל כתובת אחרת.

## הרצה מקומית

</div>

```bash
cd backend && npm ci && cp .env.example .env   # MONGODB_URI, JWT_SECRET (32+ characters), CLIENT_URL
npm run dev                                     # http://localhost:5001
cd ../frontend && npm ci
npm run dev                                     # http://localhost:5173
```

<div dir="rtl">

## בדיקות

</div>

```bash
cd backend && npm test
cd frontend && npm run test:unit
npm run test:e2e
```

<div dir="rtl">

בדיקות מסד הנתונים של ה-API צריכות `MONGODB_TEST_URI`; ה-CI מפעיל MongoDB.

## מגבלות ידועות

- עדיין אין איפוס סיסמה או אימות אימייל.
- התמונות מקושרות בכתובת, לא מועלות.
- השרת החינמי של ה-API נרדם כשאין בו שימוש.

## איך עבדתי

גרסה 1 הייתה פרויקט הגמר שלי ב-HackerU. גרסה 2 נבנתה מחדש בעזרת עוזרי קוד מבוססי AI ‏(Claude) אחרי ביקורת אבטחה. אני עובר על כל שינוי, בודק אותו ומעלה אותו לאוויר.

© Shay Acoca.

</div>

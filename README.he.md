# FuturistCards

[English](README.md) · [Français](README.fr.md) · **עברית**

[![CI](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/FuturistCards/actions/workflows/codeql.yml)

<div dir="rtl">

כרטיסי ביקור דיגיטליים שמעוצבים בסטודיו תלת־ממדי חי, משותפים בקישור או בקוד QR, ונשמרים באנשי הקשר של הטלפון בלחיצה אחת.

<a href="https://futuristcards-web.onrender.com"><img src="docs/screenshot.jpg" alt="דף הבית של FuturistCards: כרטיסי ביקור תלת־ממדיים על רקע כהה" width="100%"></a>

**[הדגמה חיה ← futuristcards-web.onrender.com](https://futuristcards-web.onrender.com)** · אתר סטטי, תמיד זמין, בלי הרשמה

## סקירה

זה היה פרויקט הגמר שלי בקורס Full Stack של HackerU (ספטמבר 2025 עד ינואר 2026). המשימה: אפליקציית CRUD לכרטיסי ביקור. בדצמבר 2026 עשיתי לו ביקורת: ב-API הראשון היה חשבון דמו משותף שכל אחד יכול היה למחוק, וחסרו בדיקות בעלות. גרסה 2 מתקנת את זה והופכת את הכרטיסים למשהו שאנשים באמת ירצו לשתף.

## יכולות עיקריות

- **סטודיו**: שישה חומרים לכרטיס, צבע הדגשה, גופנים ופריסות, עם תצוגה חיה שנוטה לכיוון הסמן ומתהפכת כדי להראות את קוד ה-QR.
- **שיתוף**: קישור שאי אפשר לנחש לכל כרטיס, קוד QR (הורדה כ-SVG), קובץ vCard, ייצוא PNG ותפריט השיתוף של הטלפון.
- **דמו בלי הרשמה**: כל מבקר מקבל סביבה פרטית שנמחקת אחרי 24 שעות.
- **חשבונות**: לוח בקרה לעריכה, שכפול ומחיקה של כרטיסים, הגדרות נראות ומונה צפיות.
- **עובד גם בלי ה-API**: כרטיסים לדוגמה מגיעים עם האפליקציה וטיוטות נשמרות במכשיר, כך שהאתר עובד גם כשה-API החינמי ישן.
- אנגלית, צרפתית ועברית (מימין לשמאל), נגיש למקלדת ולקורא מסך.

## טכנולוגיות

</div>

<p><img src="https://skillicons.dev/icons?i=js,react,vite,tailwind,nodejs,express,mongodb,jest,vitest,githubactions" alt="JavaScript, React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, GitHub Actions" height="40"></p>

<div dir="rtl">

| שכבה | טכנולוגיות |
| --- | --- |
| צד לקוח | React 19, Vite, React Router 7, Tailwind CSS, Framer Motion, Zustand, qrcode, html-to-image |
| API | Node.js 22, Express 4, Mongoose 9, Joi, JWT, bcrypt, Helmet, express-rate-limit |
| מסד נתונים | MongoDB Atlas |
| בדיקות ואחסון | Jest + Supertest, Vitest, Playwright, GitHub Actions, Render |

## איך זה עובד

1. **עיצוב.** הסטודיו עורך אובייקט כרטיס ב-store של Zustand ושומר אותו כטיוטה במכשיר. הכרטיס עצמו הוא HTML, לא WebGL: פרספקטיבה של CSS ואנימציות קפיץ נותנות את העומק, והטקסט נשאר חד וניתן לבחירה.
2. **התחלת הדמו.** `POST /api/auth/demo` יוצר משתמש זמני. הכרטיס שהמבקר כבר עיצב הופך לכרטיס הראשון שלו. שני המסמכים מקבלים תאריך `expiresAt`, ואינדקס TTL של MongoDB מוחק אותם אחרי 24 שעות.
3. **פרסום.** `POST /api/cards` בודק את הטוקן (`requireUser`), מפעיל הגבלת כתיבה, מאמת את התוכן עם Joi (שדות לא מוכרים מוסרים) ושומר את הכרטיס עם מזהה ייחודי.
4. **עריכה.** כל נתיב תחת `/api/cards/:id` עובר דרך `loadOwnCard`, שמוצא כרטיס רק אם הוא שייך למשתמש המחובר. כרטיס של משתמש אחר מחזיר 404.
5. **שיתוף.** הדף הציבורי טוען את הכרטיס לפי המזהה ומעלה את מונה הצפיות. קבצי ה-vCard וה-PNG נוצרים בדפדפן.

## ארכיטקטורה

</div>

```
frontend/src/
├── pages/        Landing, Studio, Explore, MyCards, PublicCard, Auth
├── components/   CardFace, SpatialCard (3D tilt), CardActions
├── lib/          api client, validation, vCard, PNG export, templates
└── store/        session and drafts (Zustand)
backend/
├── routes/       auth.js, cards.js
├── middleware/   auth, rate limits, sanitising, errors
├── models/       User, Card (with TTL indexes for demo data)
└── lib/          validation schemas, slugs, sample cards
```

<div dir="rtl">

כללי האימות קיימים פעם אחת בכל צד: Joi ב-`backend/lib/validation.js`, ואותם כללים ב-`frontend/src/lib/validate.js`.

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
cd backend && npm test             # 47 API tests (database tests need MONGODB_TEST_URI; CI starts MongoDB)
cd frontend && npm run test:unit   # 20 unit tests
cd frontend && npm run test:e2e    # 23 Playwright tests
```

<div dir="rtl">

ה-CI מריץ את שלוש הסוויטות, lint ו-build בכל push, וגם CodeQL.

## מצב הפרויקט

**אפליקציה עובדת, גרסה 2, באוויר.** גרסה 1 הייתה פרויקט הגמר שלי ב-HackerU. גרסה 2 נבנתה מחדש בעזרת עוזרי קוד מבוססי AI אחרי ביקורת האבטחה; אני עובר על כל שינוי, בודק אותו ומעלה אותו לאוויר.

מגבלות ידועות: עדיין אין איפוס סיסמה או אימות אימייל, התמונות מקושרות ב-URL ולא מועלות, ושרת ה-API החינמי נרדם כשאין תנועה.

## דמו חי

- אתר: **https://futuristcards-web.onrender.com** (אתר סטטי, תמיד זמין). פתחו את **Studio**, עצבו כרטיס ולחצו **Publish**: לא צריך להירשם.
- API: https://futuristcards.onrender.com/api/health (הקריאה הראשונה יכולה לקחת עד דקה)

© Shay Acoca.

</div>

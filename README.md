# سباق النرد | Dice Race Arcade

لعبة نرد بأسلوب أركيد لجوج لاعبين على نفس الهاتف. طريق وحدة من لفوق على اليمين حتى لتحت على اليسار، فيها فخاخ ومربعات كتقدّمك أو كترجّعك. النرد كيتقلب فالهوا والقطع كتمشي مربع بمربع.

## التشغيل
افتح `dist/index.html` في المتصفح، أو شغّل من جذر المستودع:
```sh
python3 -m http.server --directory dist 8000
```
من بعد افتح `http://localhost:8000`. اللعبة مكتوبة بـ HTML وCSS وJavaScript، وما كتحتاج حتى مكتبة خارجية.

## مستويات اللعبة
اللعبة تتضمن أربعة مستويات مختلفة، كل مستوى له لوح بحجم مختلف وفخاخ خاصة به:
- **المستوى 1**: لوح ٩×٧ (٦٢ مربع)، الفخاخ كما في النسخة الأصلية.
- **المستوى 2**: لوح ١٠×٦ (٥٩ مربع)، فخاخ جديدة.
- **المستوى 3**: لوح ٨×٨ (٦٣ مربع)، ترتيب فريد.
- **المستوى 4**: لوح ١١×٥ (٥٤ مربع)، تحدي إضافي.

لتغيير المستوى، استخدم قائمة "Level:" في أعلى الصفحة أو است вызвать `window.setLevel(n)` من الكونسول.

## الاختبارات
```sh
node test.cjs
```
الناتج المتوقع:
```
PASS: board topology, four traps, consecutive missed turns, finish, 100 complete simulated games.
```

## بناء تطبيق Android (APK)
يمكنك بناء ملف APK للأندرويد باستخدام Cordova. الخطوات:
1. install Node.js و Cordova:
   ```sh
   npm install -g cordova
   ```
2. إضافة منصة أندرويد:
   ```sh
   cordova platform add android
   ```
3. بناءdebug APK:
   ```sh
   cordova build android
   ```
   الملف الناتج سيكون في `platforms/android/app/build/outputs/apk/debug/app-debug.apk`.
4. (اختياري) لإصدار Release، استخدم Gradle أو `cordova release android`.

## المساهمة
يمكنك إضافة مستويات جديدة عن طريق تعديل كائن `levels` في `dist/engine.js` وإضافة خيارات في قائمة `index.html`.

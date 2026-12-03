# MODY

لعبة جري عربية مستقلة مبنية بـExpo SDK 58 وReact Native وThree.js. المشهد يعرض كاميرا ثالثة خلف اللاعب وسكة ثلاثية المسارات وقطارات وعملات ومؤثرات قدرة. يتضمن التطبيق متجر 20 شخصية، حفظًا محليًا، هدية يومية، وأسئلة التاريخ التي زود بها المستخدم.

## التطوير

```sh
npm install
npm run check
npx expo start
```

## بناء Android Preview APK

بعد تسجيل الدخول إلى حساب Expo وربط هذا المجلد بمشروع Expo جديد:

```sh
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform android --profile preview
```

لا تستخدم EAS Project ID الخاص بمشروع studylock؛ يلزم إنشاء مشروع MODY مستقل.

# ТехноМаркет — мобильный клиент (лабораторная 0.9)
Белов Григорий, 241520

## Подготовка
Это комплект исходных файлов src/ для **существующего свежего Expo-шаблона**, а не готовый проект с package.json. Сначала, в каталоге рядом с shop и shop-react:
```powershell
npx create-expo-app@latest shop-mobile --template default@sdk-58
cd shop-mobile
npm run reset-project
npx expo install expo-secure-store @react-native-async-storage/async-storage @expo/vector-icons expo-image expo-constants expo-splash-screen expo-status-bar react-native-safe-area-context
```
Ответьте n на перенос примеров, удалите только сгенерированные src/app/index.tsx и src/app/_layout.tsx. Скопируйте src из архива в shop-mobile. Если шаблон маршрутов расположен в app/ в корне, уберите папку примеров app/ перед переносом: единственный каталог маршрутов должен быть src/app/.

В app.json оставьте остальные поля шаблона, установите expo.name = "ТехноМаркет", slug = "shop-mobile-belov", userInterfaceStyle = "light", android.package и ios.bundleIdentifier = "ru.nsuem.belov.shopmobile"; удалите experiments.typedRoutes. Публичный адрес API в .env.local (подставьте собственный IP):
```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000
```
Без .env.local берётся IP из Metro hostUri, поэтому при tunnel используйте явный локальный адрес Django. Для эмулятора Android можно использовать http://10.0.2.2:8000 или http://127.0.0.1:8000 после adb reverse.

## Запуск
В отдельном PowerShell активируйте venv существующего shop, внесите IP компьютера и 127.0.0.1/localhost/10.0.2.2 в ALLOWED_HOSTS в settings.py (только разработка). Запустите:
```powershell
python manage.py runserver 0.0.0.0:8000
```
Проверьте /api/catalog/products/ с телефона. Не используйте отдельную базу или проект ticketshop: мобильное приложение рассчитано на обычный ТехноМаркет, API из 0.8. В мобильной папке:
```powershell
npx expo start
```
Expo Go должен поддерживать выбранный SDK. Для проверки входа зарегистрируйте учебного покупателя через приложение или используйте уже имеющуюся учётную запись shop. Логин и пароль от ticketshop не относятся к этой базе. STUDENT10 применяет скидку 10% без минимальной суммы, окончательную сумму рассчитывает Django из 0.8. Бесплатная доставка — информационное сообщение. Если 11.1 и 11.3 не выполнены, отмена заказа и редактирование профиля требуют этих API, соответственно.

## Что проверять
Каталог (все страницы API, затем локальный поиск и фильтрация для 20 товаров), фото, старая цена, категории, остатки, сортировка, pull-to-refresh, корзина, сохранение после перезапуска, регистрация, вход, выход, refresh token, оформление и проверка сервером, профиль, отмена (0.8 часть 11.1). Заказ появляется в React и Django admin. Не вводите реальные персональные данные в учебном приложении. 
```powershell
npx expo lint
npx expo-doctor
npx expo install --check
```

## Архитектура
src/app: Expo Router tabs + stack, Stack.Protected, карточка /product/[id], /cart, /profile, /login, /register, /checkout, /orders/[id], /edit-profile.
src/api.js: тайм-аут, JWT refresh, поддержка массива и пагинации DRF.
src/storage: SecureStore, AsyncStorage. src/context: Auth/Catalog/Cart.
src/components: нативные поля, кнопки, карточка, старая цена. src/utils: сортировка, форматирование, предварительная скидка.

## APK (опционально для основной части)
Android Studio, SDK, JDK совместимый с Gradle. Для эмулятора Android укажите EXPO_PUBLIC_API_URL=http://10.0.2.2:8000, для физического телефона — свой локальный IP. Установите expo-build-properties:
```powershell
npx expo install expo-build-properties
```
Добавьте к существующему списку expo.plugins: ["expo-build-properties", {"android":{"usesCleartextTraffic":true}}]. Это разрешение только для локального учебного HTTP, не для production. Затем:
```powershell
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
```
Для x86_64 эмулятора замените arm64-v8a на x86_64. APK: android/app/build/outputs/apk/release/app-release.apk. Django должен работать. Metro для APK не нужен. Не добавляйте node_modules, .env.local, .expo, сгенерированные android/ и ios/ или ключи подписи в Git.

## Проверки комплекта
Синтаксис JS без JSX, относительные импорты, логика фильтра и скидки, имитация постраничного API, refresh JWT и недоступности сервера проверены локально. Expo, Metro, JSX/линтер и APK здесь не запускались: проверьте на вашем устройстве. Комплект покрывает основную работу 0.9; отдельный бонус Д5–М2 из части 16 требует адаптации к events/tickets и API ticketshop.

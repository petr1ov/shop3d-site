# DRIZZLE 2.0

Интерактивная витрина детских дождевиков. Для локального запуска из корня проекта выполните `python3 -m http.server 8000` и откройте [localhost](http://localhost:8000). Сборка для просмотра не требуется. Сервер нужен для загрузки GLB.

## Управление

- Наведите указатель на дождевик, перетащите вешалку на другое место или листайте модели стрелками. На телефоне проведите по рейлу.
- Откройте карточку. Потяните за ткань для поворота или нажмите, чтобы увидеть обратную сторону. Масштаб меняется колёсиком или двумя пальцами.
- Rain Mode переключает погоду. Звук включается отдельно.
- Корзина хранится в браузере. Оформление демонстрационное, оплата и отправка заказов отсутствуют.

## Исходники

- `index.html` и `atmosphere.css` содержат витрину, каталог и корзину.
- `controls.js` обрабатывает жесты, эффекты погоды и звук Web Audio.
- `atelier.js` загружает общую модель `coat.glb` для шести расцветок и рисует материалы и воду шейдерами GLSL.
- `drape.js` задаёт геометрию, упрощённую пружинную модель и резервную отрисовку Canvas для устройств без WebGL 2.
- Для пересоздания GLB установите Blender 4.3 и Node.js, затем выполните `blender -b -t 4 --python build-coat.py`.

## Библиотеки

В `studio.js` собраны Three.js 0.169.0 с GLTFLoader и GSAP 3.12.5. См. [лицензию Three.js](THREE-LICENSE.txt) и [лицензию GSAP](https://gsap.com/standard-license/).

Для пересборки библиотек в отдельной папке установите `npm install three@0.169.0 gsap@3.12.5 esbuild@0.24.2`. Создайте файл `lib.js` со следующим содержимым.

```js
export {WebGLRenderer,Scene,OrthographicCamera,ShaderMaterial,Vector3,DoubleSide,Color,Group} from 'three'
export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
export {gsap} from 'gsap'
```

Выполните `npx esbuild lib.js --bundle --minify --format=iife --global-name=Studio --outfile=studio.js` и перенесите результат в корень витрины.

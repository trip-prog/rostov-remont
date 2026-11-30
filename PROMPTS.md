# Промпты для кадров «комната собирается»

## Главное правило

Все 5 кадров должны быть **одним и тем же кадром** одной комнаты: та же камера, тот же ракурс, тот же свет. Поэтому порядок работы строго такой:

1. Сначала генерируем **СТАДИЮ 5** (полностью готовая комната) — это единственная генерация «с нуля».
2. Каждую следующую стадию получаем **редактированием предыдущей картинки** (режим edit / inpaint: загружаете картинку и просите убрать предметы). Никогда не генерируйте стадии заново с нуля — иначе ракурс «поплывёт».
3. Идём от полной комнаты вниз: 5 → 4 → 3 → 2 → 1 (убираем предметы). На сайте кадры проигрываются в обратном порядке, и комната «собирается».

Где делать: Gemini (nano banana) — бесплатно и отлично держит кадр; альтернативы: Photoshop Generative Fill, getimg.ai.

## Требования к файлам

- Формат: JPG (или WebP), горизонталь **16:9**, минимум **1600×900** (лучше 1920×1080).
- Все 5 файлов строго одинакового размера в пикселях.
- Имена: `stage-1.jpg`, `stage-2.jpg`, `stage-3.jpg`, `stage-4.jpg`, `stage-5.jpg` — положить в папку `img/` (там сейчас лежат мои SVG-заглушки).
- Проверка качества: откройте кадры подряд как слайдшоу и быстро пролистайте. Окно, дверь, углы стен не должны «прыгать». Если что-то поплыло — перегенерируйте этот шаг ещё раз.

---

## СТАДИЯ 5 — готовая комната (генерация с нуля)

```
Photorealistic interior photograph of a cozy modern living room, warm cream and
beige tones with brass and gold accents. Wide-angle eye-level shot, camera facing
the main wall straight on. Light beige fabric sofa with decorative textured pillows,
wooden coffee table with a ceramic vase, soft area rug, brass arc floor lamp, large
potted plant in the corner, framed wall art above the sofa, elegant pendant ceiling
lamp, light oak herringbone wooden floor, smooth painted warm-white walls, large
window on the left with sheer curtains, soft warm natural daylight, gentle shadows,
high detail, professional real estate photography, 16:9
```

Если картинка понравилась — сохраняйте, это ваш «эталонный кадр». Все правки ниже делаются на его основе.

## СТАДИЯ 4 — убираем финальные штрихи (edit к стадии 5)

```
Edit this photo. Remove the framed wall art, the decorative pillows from the sofa,
the ceramic vase and all small accessories from the coffee table. Keep absolutely
everything else identical: same camera angle, same lighting, same sofa, table, rug,
floor lamp, plant, pendant lamp, walls, floor and window. Do not move the camera.
```

## СТАДИЯ 3 — убираем свет и растения (edit к стадии 4)

```
Edit this photo. Remove the brass floor lamp, the large potted plant and the pendant
ceiling lamp (leave a bare ceiling). Keep everything else identical: same camera
angle, same lighting, same sofa, coffee table, rug, walls, floor and window.
Do not move the camera.
```

## СТАДИЯ 2 — убираем мебель (edit к стадии 3)

```
Edit this photo. Remove the sofa, the coffee table and the rug completely. The room
becomes an empty renovated room with the same painted warm-white walls, the same
light oak herringbone floor and the same window with sheer curtains. Same camera
angle and lighting. Do not move the camera.
```

## СТАДИЯ 1 — черновая отделка (edit к стадии 2)

```
Edit this photo. Transform this empty renovated room into the same room during
early renovation: bare grey plaster and putty walls with visible patches, raw
concrete screed floor with some dust, no curtains on the window (bare window frame),
a few traces of construction work. Same room geometry, same camera angle, same
window position, same daylight. Do not move the camera.
```

## СТАДИЯ 0 — коробка от застройщика (edit к стадии 1)

Самый первый кадр: газоблочные стены без штукатурки, голый бетонный потолок с проводкой, стяжка с трубами — как выглядит квартира в новостройке при приёмке.

```
Edit this photo. Transform this room into the same room at the very first stage of
renovation, as handed over by the developer in a new building: walls made of bare
white aerated concrete blocks (autoclaved gas blocks) with visible grey mortar
joints between blocks, no plaster at all; raw grey concrete ceiling slab with
exposed black electrical cables in corrugated conduit stapled to the ceiling and
one temporary hanging work bulb; rough dusty concrete screed floor with thin red
and blue plumbing pipes running along the floor near the wall; bare window frame
without curtains; remove the wooden shelving frame, leave a bare concrete niche
instead. Same room geometry, same camera angle, same window position, same
daylight. Do not move the camera.
```

Если блоки получаются слишком аккуратными, добавить в конец: `make it look like a real construction site photo, slightly dusty and imperfect`. Файл: `stage-0.jpg`.

---

## Что потом

Скиньте мне 5 готовых файлов (или просто положите их в `img/` этой папки и напишите мне) — я подключу их вместо заглушек, сожму в WebP, настрою предзагрузку и выложу лабораторную версию. Если какая-то стадия не будет получаться — присылайте, что вышло, подскажу, как поправить промпт.


## Светлый вариант, визуализация комнаты

Шесть кадров встроенного ImageGen для сравнения и этапов. Варианты для сайта находятся в `img/room/`. Сначала сгенерирована готовая комната по прежнему изображению интерьера. Она стала образцом для чернового кадра; оба новых кадра использованы для промежуточных этапов.

### Без отделки

Take this exact photograph as a locked architectural plate. Depict this same apartment BEFORE renovation, at bare developer shell handover. Exact same landscape 16:9 camera, focal length, unshifted crop, walls, left window frame with the same skyline, right niche, back corners and floor junction. Replace wall finishes with exposed pale aerated concrete block masonry with realistic staggered joints. Replace finished floor with raw concrete screed, bare concrete slab ceiling with one cable and temporary bulb. Two slim runs of red and blue plumbing at wall base, including near lower right. Right niche bare. Strip the furniture, decorative lighting, coves, radiator, trim, rugs, all plants, artwork and curtains. Natural same daylight from the left. Real construction site texture and spatially coherent crisp architectural photo. At the bottom right corner show only normal floor, piping and wall, naturally continuous material. Everything in frame is physical. No sparkle, four-point star, diamond, stamp, icon, text, branding, annotation, circled mark or watermark anywhere. Single full-bleed unadorned image at the largest native resolution, 16:9.

### Черновые работы

A single photographic intermediate stage from a six-image apartment renovation timeline. REFERENCE 1 is the exact camera, room geometry and finished design. REFERENCE 2 shows the original raw shell at the same angle for additional context. Edit reference 1 strictly in place as a locked-off tripod photograph. Preserve the reference's full 16:9 landscape frame, back wall junctions, perspective, window, outdoor view, right recess, directional daylight, and native detail. Do not zoom or change lens. Show only rough-in work completed. Empty room. Base coats of patchy grey plaster now cover all the white masonry, a few set flush electrical boxes with short leads, levelled grey screed floor, undecorated raw skim ceiling and one temporary work bulb. Pipe chases mostly closed. No furniture, flooring finish, cabinetry or decoration. The lower-right corner must contain only ordinary physical room materials. No stars, decorative sparkles, graphic overlays, watermark, text or borders anywhere. Return one full photograph at maximum native size.

### Чистовая отделка

A single photographic intermediate stage from a six-image apartment renovation timeline. REFERENCE 1 is the exact camera, room geometry and finished design. REFERENCE 2 shows the original raw shell at the same angle for additional context. Edit reference 1 strictly in place as a locked-off tripod photograph. Preserve the reference's full 16:9 landscape frame, back wall junctions, perspective, window, outdoor view, right recess, directional daylight, and native detail. Do not zoom or change lens. Show the completed architectural finishes before furniture delivery. Completely empty room, clean warm white plaster, exact finished pale oak herringbone floor, skirting, cornices, white radiator at the left, finished oak shelves inside the empty right niche. Small capped cable at chandelier position. No curtains, ceiling light fixtures, artwork, furniture, floor lamp, plants, rug, coffee table, accessories or decorations. The lower-right corner must contain only ordinary physical room materials. No stars, decorative sparkles, graphic overlays, watermark, text or borders anywhere. Return one full photograph at maximum native size.

### Мебель

A single photographic intermediate stage from a six-image apartment renovation timeline. REFERENCE 1 is the exact camera, room geometry and finished design. REFERENCE 2 shows the original raw shell at the same angle for additional context. Edit reference 1 strictly in place as a locked-off tripod photograph. Preserve the reference's full 16:9 landscape frame, back wall junctions, perspective, window, outdoor view, right recess, directional daylight, and native detail. Do not zoom or change lens. Show only the furniture-delivery stage. Exact finished walls, radiator, oak floor and built-in shelving, plus the exact oatmeal linen sofa at the wall, the bare oak coffee table and the small empty side table at its right, all in the same positions as reference 1. The sofa has just its integral pale seat and back cushions. Window bare, shelves empty, small capped wires in ceiling and walls, no installed lights yet. Remove artwork, decorative cushions, plants, books, loose textiles, lamp, rug, curtains and all styling objects. The lower-right corner must contain only ordinary physical room materials. No stars, decorative sparkles, graphic overlays, watermark, text or borders anywhere. Return one full photograph at maximum native size.

### Освещение

A single photographic intermediate stage from a six-image apartment renovation timeline. REFERENCE 1 is the exact camera, room geometry and finished design. REFERENCE 2 shows the original raw shell at the same angle for additional context. Edit reference 1 strictly in place as a locked-off tripod photograph. Preserve the reference's full 16:9 landscape frame, back wall junctions, perspective, window, outdoor view, right recess, directional daylight, and native detail. Do not zoom or change lens. Show the lighting-installation stage before decoration. Preserve exact completed walls, floor, radiator, shelving, simple sofa, low oak coffee table and side table in their exact reference 1 positions. Now the glass globe chandelier, two brass sconces and the arched standing floor lamp are installed precisely as in reference 1. Remove the painting, additional pillows, throws, curtains, indoor plants, rug, vases, books, candles and all other decorative objects. No styling, ledges and tabletops are bare. Daytime architectural photo with tasteful subtle warm illumination. The lower-right corner must contain only ordinary physical room materials. No stars, decorative sparkles, graphic overlays, watermark, text or borders anywhere. Return one full photograph at maximum native size.

### Готовая комната

Create a new high-resolution photographic master of this exact finished living room. Use the reference as the camera/framing and architectural template for a renovation before/after slider. Landscape 16:9, largest native resolution available. Preserve all room corners, back wall/floor junction, left window, right recess and the straight-on viewpoint. Improve the interior photography itself: authentic tactile pale oak herringbone laid across the whole floor, warm light stone plaster, a low pale oatmeal linen sofa with genuine textured seams, refined low solid oak coffee table, one softly desaturated navy linen cushion, a loose small branch in a vase, carefully curated right-hand oak shelves. Aged brass lighting and a framed geometric print. Give the room fresh directional late-morning daylight from the left with gentle realistic shadow falloff and layers of light that reveal the grain and fabric. Beautiful considered editorial photograph of an attainable renovated Russian city flat, not a luxury palace. Keep lampshade, entire sofa, coffee table and rug edges inside frame, step back just enough to show the whole setting, no enlargement of furniture, straight verticals. Optically crisp, rich midtones, natural color, generous daylight without blown window or crushed blacks. No people, typography, watermark, brand names, borders or split image. Single full-bleed photograph, no comparison.

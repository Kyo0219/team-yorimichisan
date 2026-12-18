# トップの挿絵

`public/railway.webp` は組み込みの ImageGen でこのプロジェクト用に生成しました（2026-12-17、WebP に圧縮）。東京をイメージした架空の風景です。路線の実景や施設の写真としては使いません。各駅の写真は [路線別の写真一覧](lines.md#写真の追加) に出典を記録しています。

## 生成時のプロンプト

Use case: illustration-story. Asset type: the lead hand-painted landscape illustration for the front page of a refined Japanese student railway travel journal, wide horizontal illustration about 2:1, on bare pure white paper. Make an exquisite, inviting, confident contemporary Japanese travel-poster gouache and colored-pencil illustration, flat areas of color with fine dry-brush texture, slightly imperfect silkscreen edges, elegant simplified shapes, atmospheric perspective. A bright silver-white Tokyo commuter train with a clean turquoise-blue horizontal stripe and deep petrol glass windows, looking slightly towards the viewer, travelling from right to left across a steel girder bridge over an urban canal. The cab front should be visible near the center of the picture and the carriages recede toward the right. The train is the strong focal point, relatively large, unmistakably a Japanese subway train, beautifully detailed. Lush layered Japanese trees in deep blue-green, sage, yellow green beside the water. A cluster of charming Tokyo neighborhood houses with a terracotta shop awning and stairs by the canal in the lower right foreground. Beyond it a few light misty blue urban buildings and a single slender vermilion Tokyo Tower rises on the right, pale dusty sky blue patch of summer sky with small hand-drawn white clouds and two tiny swallows. Gentle sunlit warm late afternoon. Small reflections on the pale blue water below, plants in foreground. Compose as one continuous panoramic vignette for an editorial book, subjects form a natural diagonal from lower left to upper right. The horizon is near the center vertically. CRUCIAL: all four outer edges of the illustration feather into untouched pure white paper with organic irregular drybrush edges and white negative space, especially on the left and at bottom. The illustrated area itself should feel rich, lively and colorful. No borders, no type or lettering of any kind, no people in focus, no text, no signage, no logos, no watermark, no UI, no collage, no mockup, no paper shadows.

## 食べ物・買い物の挿絵

同じく組み込みの ImageGen で `public/snacks.webp` を一枚のイラストシートとして制作しました。実際の商品写真と区別するため、画面に「イメージ」と表示します。表示する部分は `src/components/SpotCard.tsx` の対応表と CSS で指定しています。`public/railway-small.webp` はトップの挿絵の軽量版です。

Use case: illustration-story. Asset type: a SINGLE perfectly square sprite sheet for the food and shopping icons of a Japanese travel journal. Exactly 3 rows by 3 columns of individual illustrations aligned on an invisible square grid, evenly spaced, nine isolated motifs on a pure white (#ffffff) background. Each subject is centered at the exact center of its cell (one sixth, one half, five sixths), facing 3/4 towards the viewer. Make all subjects approximately the SAME SIZE, filling approximately 70% of a cell with ample clean white margins all around and NO overlap. Do not draw the borders or divider lines of the grid. No text of any kind, no numbers, labels, logos or lettering. No people or characters.
Art direction: exquisite small editorial watercolor and gouache drawings for a refined Tokyo travel journal. Painterly Japanese food illustration, charming real details and luminous fresh colors, fine ink with natural brush texture, dark forest green, muted sky blue, cream, warm ochre, maple brown and a touch of vermilion. Accurate appetizing subjects. Soft little grounding brush shadows. Clean professional illustrations. NO photographic rendering, vector icon outlines or 3D render.
Include ONLY these nine motifs, in this exact order:
TOP row left: a small forest green Japanese supermarket shopping basket containing a loaf of bread, a carton of milk and a couple vegetables.
TOP row center: a beautiful indigo-striped white ceramic bowl of hot Japanese kake udon, thick noodles and clear broth with chopped scallions.
TOP row right: a single triangular Japanese white rice onigiri with a simple dark nori wrapper, on a small green-blue ceramic plate.
MIDDLE row left: a delicious golden brown dorayaki pancake sandwich cut into two halves showing dark red sweet bean filling, on a small leaf-green plate.
MIDDLE row center: a blue ceramic coffee cup with latte art and a thick slice of Japanese brown sugar toast with a pat of butter.
MIDDLE row right: a simple thick slice of tiramisu topped with fine cocoa powder on an ivory dish with a tiny spoon.
BOTTOM row left: a glass cup of dark hot chocolate topped with three red raspberries.
BOTTOM row center: a white coffee cup and saucer beside a small stack of two colorful, plainly bound books.
BOTTOM row right: a traditional wooden square masu scoop with white rice grains and two golden rice stalks.
Please keep the ordering, even spacing and plain white generous margins.

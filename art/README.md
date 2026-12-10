# صور الأشكال الأصلية

كل صورة: كل سطر = شكل واحد (راس | جسم | ذيل). القص يصير بـ `tools/cut-sheets.py`:

```bash
python3 tools/cut-sheets.py art/sheets/1-foods.png melon,cucumber2,donut2,corn2,strawberry,orange,kiwi,cookie,sushi,lollipop
python3 tools/cut-sheets.py art/sheets/2-animals.png tiger,zebra,leopard,ladybug,bee,furball,dino,shark
python3 tools/cut-sheets.py art/sheets/3-elements.png magma,ice,galaxy2,electric,slime,fire
python3 tools/cut-sheets.py art/sheets/4-iraq-luxury.png royal,iraqflag,babylon,dates,diamond,robot
python3 tools/cut-sheets.py art/sheets/5-legends.png cobra,dragon,croc,whale,cow,bull,lion,swan --blocks 0-890,890-1774
```
الناتج بـ `app/skins/<id>/{head,body,tail}.webp`، وبعدها ينضاف الشكل لقائمة `IMG_SKINS` بـ `app/js/skins.js` (الاسم، الندرة، السعر).
إذا الصورة خلفيتها مو شفافة، تنشال أول بـ rembg (`isnet-general-use`).

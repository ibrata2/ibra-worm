// IBRA SNAKE — النصوص (عربي / إنكليزي) وأسماء الدود المنافس
'use strict';

const TXT = {
  ar: {
    title: 'حية ابرا', sub: 'كُل، اكبر، وحاصر الكل!', play: 'العب', yourName: 'اسمك', namePh: 'اكتب اسمك…',
    skins: 'الأشكال', locked: 'مقفل', needPts: 'يحتاج', pts: 'نقطة', yourPts: 'نقاطك', best: 'أفضل طول', select: 'اختيار',
    settings: 'الإعدادات', about: 'حول', back: 'رجوع', close: 'إغلاق',
    lang: 'اللغة', theme: 'الخلفية', themePaper: 'ورق مربعات', themeDark: 'ليلي ذهبي', sound: 'الصوت', on: 'تشغيل', off: 'إطفاء',
    bots: 'عدد المنافسين', few: 'قليل', normal: 'عادي', many: 'هواية', diff: 'صعوبة المنافسين', easy: 'سهل', mid: 'متوسط', hard: 'صعب',
    control: 'التحكم باللمس', ctrlStick: 'عصا تحكم', ctrlFollow: 'اتبع الإصبع', quality: 'الجودة', qHigh: 'عالية', qLow: 'خفيفة (للأجهزة الضعيفة)',
    length: 'الطول', kills: 'القتلى', rank: 'الترتيب', time: 'الوقت', leaderboard: 'الأقوى',
    paused: 'متوقفة', resume: 'كمّل', menu: 'القائمة', fullscreen: 'ملء الشاشة',
    over: 'انتهت!', killedBy: 'أكلتك', hitWall: 'ضربت بالحافة!', again: 'العب مرة ثانية', earned: 'ربحت', newSkin: 'انفتح شكل جديد:',
    newBest: '🏆 رقم قياسي جديد!', boost: 'تسريع',
    kill: '+ قتل!', dbl: 'دبل كيل!', tri: 'تريبل كيل!!', mega: 'ما ينوقف!!!', rankUp: 'ترتيبك صعد!', top1: '👑 الأول!',
    hintDesk: 'وجّه بالماوس · اضغط كليك أو Space للتسريع · Esc إيقاف',
    hintTouch: 'اسحب بالجهة اليسرى للتوجيه · اضغط ⚡ للتسريع',
    upChecking: 'فحص التحديث…', upLatest: '✔ النسخة حديثة', upNew: '⬆ توجد نسخة جديدة', upInstall: 'اضغط للتحديث', upDownload: 'اضغط للتحميل',
    upDownloading: 'جارِ التحميل', upInstalling: 'جارِ التثبيت…', upAllow: 'اسمح بتثبيت التطبيقات ثم اضغط مرة ثانية', upErr: 'صار خطأ — اضغط للمحاولة', upFail: 'ما گدرت أفحص التحديث',
    aboutTitle: 'حول اللعبة', aboutDev: 'برمجة وتطوير ابراهيم الخزرجي', aboutSite: 'موقع تطبيقاتي', aboutTg: 'تليكرام', aboutTt: 'تيك توك', aboutReq: 'اطلب تطبيق أو لعبة',
    aboutText: 'لعبة حية أونلاين ستايل: تاكل النقاط وتكبر، تسرّع وتحاصر المنافسين حتى يضربون بجسمك ويتحولون أكل إلك. اجمع النقاط وافتح أشكال جديدة: خيارة، ركية، جلي، دونات، عرنوص، فروة وغيرها.',
    you: 'أنت',
  },
  en: {
    title: 'IBRA SNAKE', sub: 'Eat, grow, and trap everyone!', play: 'PLAY', yourName: 'Your name', namePh: 'Type your name…',
    skins: 'Skins', locked: 'Locked', needPts: 'Needs', pts: 'pts', yourPts: 'Your points', best: 'Best length', select: 'Select',
    settings: 'Settings', about: 'About', back: 'Back', close: 'Close',
    lang: 'Language', theme: 'Background', themePaper: 'Grid paper', themeDark: 'Gold night', sound: 'Sound', on: 'On', off: 'Off',
    bots: 'Opponents', few: 'Few', normal: 'Normal', many: 'Many', diff: 'Opponent skill', easy: 'Easy', mid: 'Medium', hard: 'Hard',
    control: 'Touch control', ctrlStick: 'Joystick', ctrlFollow: 'Follow finger', quality: 'Quality', qHigh: 'High', qLow: 'Light (low-end devices)',
    length: 'Length', kills: 'Kills', rank: 'Rank', time: 'Time', leaderboard: 'Leaderboard',
    paused: 'Paused', resume: 'Resume', menu: 'Menu', fullscreen: 'Fullscreen',
    over: 'Game over!', killedBy: 'Eaten by', hitWall: 'You hit the edge!', again: 'Play again', earned: 'Earned', newSkin: 'New skin unlocked:',
    newBest: '🏆 New record!', boost: 'Boost',
    kill: '+ Kill!', dbl: 'Double kill!', tri: 'Triple kill!!', mega: 'Unstoppable!!!', rankUp: 'Ranking up!', top1: '👑 Number 1!',
    hintDesk: 'Steer with the mouse · Click or Space to boost · Esc to pause',
    hintTouch: 'Drag on the left side to steer · Tap ⚡ to boost',
    upChecking: 'Checking for updates…', upLatest: '✔ Up to date', upNew: '⬆ New version available', upInstall: 'tap to update', upDownload: 'tap to download',
    upDownloading: 'Downloading', upInstalling: 'Installing…', upAllow: 'Allow installing apps, then tap again', upErr: 'Error — tap to retry', upFail: 'Could not check for updates',
    aboutTitle: 'About', aboutDev: 'Developed by Ibrahim Al-Khazraji', aboutSite: 'My apps', aboutTg: 'Telegram', aboutTt: 'TikTok', aboutReq: 'Request an app or game',
    aboutText: 'A .io-style worm game: eat dots and grow, boost and wrap around rivals until they crash into your body and turn into food for you. Collect points to unlock skins: cucumber, watermelon, jelly, donut, corn, fluffy and more.',
    you: 'You',
  }
};

// أسماء الدود المنافس (بدون أسماء عشائر)
const BOT_NAMES = [
  'حسوني', 'أبو علي', 'زيزو', 'كرّار', 'دودة بغداد', 'سجاد', 'مصطفى', 'نونو', 'أبو جاسم', 'حمودي', 'علاوي', 'بطل الكرادة',
  'Snake King', 'heart broken', 'Pelangi', 'ZiZo', 'Koreyoshi', 'NoobMaster', 'Shadow', 'Lord Worm', 'Mr. Noodle', 'Tiny', 'Bolt',
  'جيمر عراقي', 'ملك الأكل', 'الجوعان', 'فرّوج', 'سمسم', 'أم الخير', 'رورو', 'تيتو', 'Durjerr', 'JiwaSunyi', 'snake🎶', 'Rambo', 'GG',
  'وحش الهور', 'سريع', 'بلبل', 'Gamer_IQ', 'xX_Pro_Xx', 'Lolo', 'Spaghetti', 'Captain', 'Ninja', 'Toffee', 'كيكة', 'دبدوب'
];

// نصوص الإضافات (متجر، أغراض، أعلام، جماعي، أونلاين، تلفزيون)
Object.assign(TXT.ar, {
  coins: 'عملات', gems: 'جواهر', shop: 'المتجر', flag: 'العلم', chooseFlag: 'اختار علمك', all: 'الكل',
  buy: 'شراء', equip: 'اختيار', equipped: '✔ مختار', upgrade: 'تطوير', maxLv: 'أعلى مستوى', notEnough: 'ما عندك كفاية!',
  lv1: '★ بداية أطول', lv2: '★★ هالة مضيئة', lv3: '★★★ شرارات + مغناطيس أقوى', bought: 'تم الشراء! 🎉', upgraded: 'تطوّر الشكل! ⭐',
  pMagnet: '🧲 مغناطيس!', pShield: '🛡️ درع!', shieldSaved: '🛡️ الدرع حماك!',
  solo: 'لعب فردي', online: 'لعب أونلاين 🌐',
  onlineTitle: 'اللعب أونلاين', connecting: 'جارِ الاتصال…', connFail: 'ما گدرت أتصل — تأكد من الإنترنت وجرّب مرة ثانية', retry: 'إعادة المحاولة',
  createRoom: '➕ سوّي غرفة', joinCode: 'ادخل رمز الغرفة', join: 'دخول',
  room: 'الغرفة', roomFull: 'الغرفة مليانة', hostLeft: 'صاحب الغرفة طلع', waitingInit: 'جارِ الدخول للغرفة…', shareCode: 'اضغط رمز الغرفة حتى تنسخه وترسله لصديقك',
  onlineHelp: 'سوّي غرفة وشارك رمزها، أو اكتب رمز غرفة صديقك.', invalidCode: 'اكتب رمز الغرفة من 5 خانات مثل ABCD0.', roomMissing: 'ما لكينا الغرفة. تأكد من الرمز وأن صاحبها بعده داخل.',
  copyCode: 'نسخ الرمز', codeCopied: 'تم نسخ رمز الغرفة',
  respawnIn: 'ترجع بعد', tvLobby: 'حية ابرا', tvJoin: 'امسح الكود بموبايلك حتى تدخل · لحد 4 لاعبين', tvStart: 'اضغط A حتى تبدأ',
  tvSkin: 'X / Y تغيير الشكل', waitingPlayers: 'بانتظار اللاعبين…', player: 'لاعب', newLv: 'نجمة جديدة',
  rarity: 'الندرة',
});
Object.assign(TXT.en, {
  coins: 'Coins', gems: 'Gems', shop: 'Shop', flag: 'Flag', chooseFlag: 'Choose your flag', all: 'All',
  buy: 'Buy', equip: 'Select', equipped: '✔ Selected', upgrade: 'Upgrade', maxLv: 'Max level', notEnough: 'Not enough!',
  lv1: '★ Longer start', lv2: '★★ Glowing aura', lv3: '★★★ Sparkles + stronger magnet', bought: 'Purchased! 🎉', upgraded: 'Skin upgraded! ⭐',
  pMagnet: '🧲 Magnet!', pShield: '🛡️ Shield!', shieldSaved: '🛡️ Shield saved you!',
  solo: 'Solo', online: 'Play online 🌐',
  onlineTitle: 'Play online', connecting: 'Connecting…', connFail: 'Could not connect — check the internet and retry', retry: 'Retry',
  createRoom: '➕ Create room', joinCode: 'Room code', join: 'Join',
  room: 'Room', roomFull: 'Room is full', hostLeft: 'The host left', waitingInit: 'Joining the room…', shareCode: 'Tap the room code to copy it and send it to a friend.',
  onlineHelp: 'Create a room and share its code, or enter a friend’s room code.', invalidCode: 'Enter a 5-character room code such as ABCD0.', roomMissing: 'Room not found. Check the code and make sure the host is still playing.',
  copyCode: 'Copy code', codeCopied: 'Room code copied',
  respawnIn: 'Back in', tvLobby: 'IBRA SNAKE', tvJoin: 'Scan the code with your phone to join · up to 4 players', tvStart: 'Press A to start',
  tvSkin: 'X / Y change skin', waitingPlayers: 'Waiting for players…', player: 'Player', newLv: 'New star',
  rarity: 'Rarity',
});

Object.assign(TXT.ar, {
  story: 'طور القصة', storyStage: 'المرحلة', storyFood: 'الأكل', storyBoss: 'وحوش',
  retryStage: 'أعد المرحلة', storyGift: 'انفتح سكن', storyCleared: 'كملت المرحلة',
  storyLocked: 'مقفلة', storyGate_maze: 'المتاهة', storyGate_lava: 'بوابة اللافا',
  storyGate_space: 'البوابة الفضائية', storyGate_bonus: 'بوابة البونص',
  returnRoom: 'ارجع لنفس الغرفة', returningRoom: 'دترجع لنفس الغرفة…',
  snakes: 'أفاعي', birds: 'طيور', wild: 'حيوانات متوحشة', pets: 'حيوانات أليفة',
  cute: 'بناتي', street: 'شبابي', space: 'فضائي'
});
Object.assign(TXT.en, {
  story: 'Story mode', storyStage: 'Stage', storyFood: 'Food', storyBoss: 'Bosses',
  retryStage: 'Retry stage', storyGift: 'Skin unlocked', storyCleared: 'Stage cleared',
  storyLocked: 'Locked', storyGate_maze: 'Maze', storyGate_lava: 'Lava gate',
  storyGate_space: 'Space gate', storyGate_bonus: 'Bonus gate',
  returnRoom: 'Respawn in room', returningRoom: 'Respawning in this room…',
  snakes: 'Snakes', birds: 'Birds', wild: 'Wild animals', pets: 'Pets',
  cute: 'Cute', street: 'Street', space: 'Space'
});

Object.assign(TXT.ar, { storyGo: 'ابدأ المرحلة', storyFight: 'اهزم الحراس وافتح البوابة' });
Object.assign(TXT.en, { storyGo: 'Start stage', storyFight: 'Defeat the guardians and open the gate' });

Object.assign(TXT.ar,{biomeSlow:'تيار بطيء',biomeBoost:'منطقة سرعة',biomeRich:'غذاء غني',biomeLevel:'عالم',biome_food:'اجمع الأكل',biome_coins:'اجمع العملات',biome_time:'اصمد (ث)',biome_beacons:'زر المنارات',biome_growth:'زيادة الكتلة',biome_kills:'اهزم المنافسين',biome_boss:'الحراس الباقون',biomeGate:'البوابة مفتوحة',biomeCleared:'عالم جديد!'});
Object.assign(TXT.en,{biomeSlow:'Slow current',biomeBoost:'Speed zone',biomeRich:'Rich food',biomeLevel:'World',biome_food:'Collect food',biome_coins:'Collect coins',biome_time:'Survive (s)',biome_beacons:'Visit beacons',biome_growth:'Mass gained',biome_kills:'Defeat rivals',biome_boss:'Guardians left',biomeGate:'Gate open',biomeCleared:'New world!'});

Object.assign(TXT.ar,{eventBoss:'زعيم المرحلة',darkness:'رؤية محدودة',biome_gold:'تفاحات ذهبية',biome_switches:'عطّل الحواجز',tailShrink:'ذيل أقصر',arcadeScore:'السكور',speedRank:'سرعة',restartLocal:'إعادة فورية'});
Object.assign(TXT.en,{eventBoss:'Boss event',darkness:'Limited visibility',biome_gold:'Golden apples',biome_switches:'Disable obstacles',tailShrink:'Tail shortened',arcadeScore:'Score',speedRank:'Speed',restartLocal:'Restart'});

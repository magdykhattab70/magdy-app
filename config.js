// ==========================================================
// config.js  -  ملف الإعدادات: عدّل هنا من غير ما تلمس باقي الكود
// بيتحفظ الكلام اللي بتكتبه في الصفحة على جهازك (localStorage).
// مفيش مفاتيح سرية في أي ملف. ماتحطش باسوردات هنا.
// ==========================================================
const APP_TITLE = 'تطبيق د مجدي الشخصي';

// ترتيب الأقسام وإظهارها. شيل اسم القسم عشان يختفي، أو غيّر ترتيبه.
// أقسام جاهزة: money goal expenses quote goals habits water mood night intention gratitude question matrix precommit back salah tasbeeh wird quran am pm full baby kid family meals lunch reading cards wheel focus breath brain gym predict challenge nowithout deferred notes calc rewards tree score calendar stats games lesson week history fb ideas settings
// وأي id من أقسامك الجديدة (CUSTOM تحت) تضيفه هنا.
const SECTIONS = ['money', 'goal', 'expenses', 'quote', 'goals', 'habits', 'water', 'mood', 'night', 'intention', 'gratitude', 'question', 'matrix', 'precommit', 'back', 'salah', 'tasbeeh', 'wird', 'quran', 'am', 'pm', 'full', 'baby', 'kid', 'family', 'meals', 'lunch', 'reading', 'cards', 'wheel', 'focus', 'breath', 'brain', 'gym', 'predict', 'challenge', 'nowithout', 'deferred', 'notes', 'calc', 'rewards', 'tree', 'score', 'calendar', 'stats', 'games', 'lesson', 'week', 'history', 'fb', 'ideas', 'settings'];

// أقسام جديدة تضيفها بنفسك. الأنواع: notes (خانة كتابة) | checklist (قايمة تتعلّم) | links (روابط) | text (كلام ثابت)
// لو في قايمة daily: true كل بند بيتحسب في الإنجاز اليومي (+١٪ لكل بند).
const CUSTOM = [
  // مثال (شيل علامة // عشان يشتغل):
  // { id: 'water', title: 'مية', label: 'عادة يومية', type: 'checklist', daily: true, items: ['٨ أكواب مية', 'مشي ١٠ دقايق'] },
  // { id: 'books', title: 'كتب أقراها', label: 'روابط', type: 'links', items: [{ name: 'اسم', note: 'ملاحظة', url: 'https://example.com' }] },
];

// أفكار مبدئية لقسم "أفكارنا الجديدة" (تقدر تضيف وتمسح من الصفحة نفسها كمان)
const IDEAS = ['إضافة جدول نشر فيسبوك', 'ضبط قايمة الغداء الأسبوعية'];

// الدوريات في قسم الماتشات (الـ slug من ESPN). شيل أو زوّد.
// الصيغة: [slug, الاسم, onlyTeams]. لو الثالث true بيظهر بس ماتشات الفرق المهمة (TEAMS تحت).
const LEAGUES = [
  ['uefa.champions', 'دوري أبطال أوروبا'], ['eng.1', 'الدوري الإنجليزي'], ['esp.1', 'الدوري الإسباني'], ['ita.1', 'الدوري الإيطالي'],
  ['ger.1', 'الدوري الألماني'], ['fra.1', 'الدوري الفرنسي'], ['uefa.europa', 'الدوري الأوروبي'], ['caf.champions', 'دوري أبطال أفريقيا'], ['caf.confed', 'الكونفدرالية'],
  ['caf.nations', 'كأس أفريقيا'], ['fifa.worldq.caf', 'تصفيات كأس العالم أفريقيا'], ['fifa.friendly', 'ودية دولية', true],
];

// الفرق المهمة: [جزء من الاسم بالإنجليزي زي ما بيظهر في المصدر, الاسم اللي يظهر]. الأهلي دايمًا الأول. غيّر وزوّد براحتك.
const TEAMS = [
  ['Al Ahly', 'الأهلي'], ['Zamalek', 'الزمالك'], ['Egypt', 'منتخب مصر'], ['Pyramids', 'بيراميدز'],
  ['Real Madrid', 'ريال مدريد'], ['Barcelona', 'برشلونة'], ['Manchester City', 'مان سيتي'], ['Liverpool', 'ليفربول'], ['Arsenal', 'أرسنال'],
  ['Manchester United', 'مان يونايتد'], ['Chelsea', 'تشيلسي'], ['Bayern', 'بايرن ميونخ'], ['Paris Saint-Germain', 'باريس سان جيرمان'],
  ['Juventus', 'يوفنتوس'], ['Inter', 'إنتر'], ['Milan', 'ميلان'], ['Atlético', 'أتلتيكو مدريد'], ['Dortmund', 'دورتموند'], ['Tottenham', 'توتنهام'],
  ['Napoli', 'نابولي'], ['Roma', 'روما'], ['Atalanta', 'أتالانتا'], ['Lazio', 'لاتسيو'], ['Newcastle', 'نيوكاسل'], ['Aston Villa', 'أستون فيلا'], ['Leverkusen', 'ليفركوزن'], ['Leipzig', 'لايبزيج'], ['Sevilla', 'إشبيلية'], ['Real Sociedad', 'ريال سوسيداد'], ['Marseille', 'مارسيليا'], ['Benfica', 'بنفيكا'], ['Porto', 'بورتو'], ['Ajax', 'أياكس'], ['Sundowns', 'صن داونز'], ['Esperance', 'الترجي'], ['Wydad', 'الوداد'], ['Raja', 'الرجاء'], ['Al Masry', 'المصري'], ['Ismaily', 'الإسماعيلي'], ['Al Ittihad', 'الاتحاد السكندري'],
];

// شاشات التطبيق: كل قسم تابع لشاشة. الشاشات الرئيسية بتظهر في الشريط السفلي، الباقي تحت "المزيد".
const AREAS = {
  home: { t: 'الرئيسية', ic: '🏠', secs: ['tree', 'quote', 'intention', 'goals', 'habits', 'matrix', 'precommit', 'question', 'night', 'gratitude', 'score'] },
  money: { t: 'الفلوس', ic: '💰', secs: ['money', 'goal', 'expenses', 'rewards', 'lesson'] },
  faith: { t: 'الدين', ic: '🕌', secs: ['salah', 'tasbeeh', 'wird', 'quran', 'am', 'pm', 'full'] },
  health: { t: 'الصحة', ic: '💚', secs: ['mood', 'water', 'back', 'gym', 'breath', 'focus', 'brain'] },
  learn: { t: 'التعلم والقراءة', ic: '📚', secs: ['reading', 'cards', 'notes', 'wheel'] },
  family: { t: 'العيلة والأكل', ic: '🍽️', secs: ['baby', 'kid', 'family', 'meals', 'lunch'] },
  football: { t: 'كورة', ic: '⚽', secs: ['games', 'predict'] },
  history: { t: 'تاريخ', ic: '🏛️', secs: ['history'] },
  track: { t: 'تتبع وإحصائيات', ic: '📊', secs: ['calendar', 'stats', 'challenge', 'nowithout', 'deferred', 'week'] },
  tools: { t: 'أدوات وإعدادات', ic: '🧰', secs: ['calc', 'ideas', 'fb', 'settings'] },
};
const MAIN_AREAS = ['home', 'money', 'faith', 'health'];
// أيقونة كل قسم في قايمة الرئيسية
const ICONS = {
  tree: '🌳', quote: '💬', intention: '🎯', goals: '🏆', habits: '✅', matrix: '🧭', precommit: '🤝', question: '❓', night: '🌙', gratitude: '🙏', score: '⭐',
  money: '💰', goal: '🏁', expenses: '🧾', rewards: '🎁', lesson: '📘',
  salah: '🕌', tasbeeh: '📿', wird: '📖', quran: '📕', am: '🌅', pm: '🌇', full: '📜',
  mood: '😌', water: '💧', back: '🦴', gym: '💪', breath: '🌬️', focus: '🧘', brain: '🧠',
  reading: '📚', cards: '🃏', notes: '📝', wheel: '🎡',
  baby: '👶', kid: '🧒', family: '👨‍👩‍👧', meals: '🍽️', lunch: '🥗',
  games: '⚽', predict: '🔮', history: '🏛️',
  calendar: '📅', stats: '📊', challenge: '🏅', nowithout: '🚫', deferred: '⏳', week: '🗓️',
  calc: '🧮', ideas: '💡', fb: '🗣️', settings: '⚙️',
};


const TIMEZONE = 'Africa/Cairo';

// ----- محتوى -----
// config.js : ده الملف الوحيد اللي تعدله عشان تغير المحتوى. مفيش أي مفتاح سري هنا.
// This is the only file you need to edit to change content.
const STRETCHES = ['القطة والجمل (cat-camel)', 'وضع الطفل (child\'s pose)', 'الركبة للصدر', 'مط عضلة الورك (half-kneeling)', 'لف الركبتين وانت نايم'];
const LUNCH = [
    ['فراخ مشوية بالليمون والروزماري مع بطاطس وسلطة', 'غربي'],
    ['ملوخية بالأرانب أو الفراخ مع رز', 'شرقي'],
    ['سلمون أو سمك فيليه في الفرن مع خضار', 'غربي'],
    ['كفتة داود باشا بالصلصة مع رز', 'شرقي'],
    ['باستا بالدجاج والمشروم بصوص طماطم', 'غربي'],
    ['محشي كرنب وورق عنب مع فراخ', 'شرقي'],
    ['برجر لحمة بيتي مع بطاطس ودجاج', 'غربي'],
];
const QUESTIONS = ['إيه أكتر حاجة عملتها النهاردة وكنت فخور بيها؟', 'لو معاك ساعة فاضية كل يوم، هتستخدمها في إيه؟', 'إيه الحاجة الصغيرة اللي تخلي يومك أحسن؟'];
const HISTORY = [
    { era: 'إسلامي', items: [
        { name: 'السيرة النبوية، أحمد عامر', note: '٢٦ حلقة', url: 'https://www.youtube.com/playlist?list=PLSSxr3Rf2_X2oKwiy4UhzIdj4ACzB6dee' },
        { name: 'الدولة الأموية، قناة ورق', note: '٨ حلقات مترتبة', url: 'https://www.waraqs.com/paths/empire/umayyads' },
        { name: 'قصة الدولة الأموية كاملة', note: 'قايمة يوتيوب', url: 'https://www.youtube.com/playlist?list=PLsOBt4sOjkQfmBT-lEUeISAFZWoqzcxQX' },
        { name: 'الدولة العباسية، قناة ورق', note: '١٤ حلقة مترتبة', url: 'https://www.waraqs.com/paths/empire/abbasids' },
        { name: 'العباسيين من البداية للسقوط', note: 'قايمة يوتيوب', url: 'https://www.youtube.com/playlist?list=PLDf-tnTI3K8gWRXHdEXnVdupqTZA66ldA' },
        { name: 'قصة الأندلس، راغب السرجاني', note: '١٢ درس', url: 'https://faqieh.com/ar/playlists/2212' },
        { name: 'الأندلس', note: 'قايمة يوتيوب', url: 'https://www.youtube.com/playlist?list=PL9FU4-iAsDfJKZ9C0ixs1mTbrnE6ort0V' },
        { name: 'تاريخ العصر المملوكي', note: 'قايمة يوتيوب', url: 'https://www.youtube.com/playlist?list=PL4iGu_OXaagTbBdZsSGw3-gJ33CRFL0s_' },
        { name: 'قصة الدولة العثمانية، راغب السرجاني', note: 'حوالي ٨ ساعات، ١٠ أجزاء', url: 'https://faqieh.com/ar/playlists/1511' },
        { name: 'العثمانيين: البداية والسقوط، د. علاء حمودة', note: 'مسلسل', url: 'https://alaafans.com/series/ottoman-empire' },
        { name: 'الحروب الصليبية، الجزيرة الوثائقية', note: '٤ حلقات', url: 'https://www.youtube.com/playlist?list=PLphDzNR2-y7F7-ShpezdZ8iZZRAREKa2R' },
        { name: 'العصر الذهبي للعلوم، الجزيرة', note: '٦ حلقات', url: 'https://www.youtube.com/playlist?list=PLJyrzEL-wvYJn9MTthcLsnsafhDQg3svd' },
        { name: 'التاريخ الكامل للمغول', note: 'قايمة يوتيوب', url: 'https://www.youtube.com/playlist?list=PL10D94CF4EA99578A' },
        { name: 'الخلافة الإسلامية في ألف عام، د. إبراهيم العسال', note: 'العمود الفقري بالترتيب الزمني (أرشيف)', url: 'https://ibrahim-alassal.bakry.tech/episodes/' },
    ] },
    { era: 'فرعوني', items: [
        { name: 'أرض الحضارة', note: '١٤٩ فيديو، من مصر قبل التاريخ', url: 'https://www.youtube.com/playlist?list=PLJ_GEgUjCHpIWXnF0BFFmL_NTcnjNMIlc' },
        { name: 'الحضارة المفقودة', note: '١٥ حلقة. نظريات بديلة بتخالف رأي علماء المصريات', url: 'https://www.youtube.com/playlist?list=PL-07J7i9NNEXep1kgj6cRbHfbyl38WHJ3' },
    ] },
    { era: 'تاريخ عالمي', items: [
        { name: 'Crash Course بالعربي، DW', note: '٤٢ حلقة من الثورة الزراعية', url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtPfI7iNFFINDNkuxnvl88w3' },
    ] },
];

/** Arabic is written, not translated. Each language has its own rhythm.
 *  Latin codes, piece numbers and prices stay LTR inside Arabic paragraphs. */
export const en = {
  dir: 'ltr', lang: 'en',
  tagline: 'LESS NOISE. MORE PRESENCE.',
  release: 'THE RELEASE', foundation: 'THE FOUNDATION', threshold: 'THE THRESHOLD',
  index: 'INDEX', bag: 'BAG', account: 'ACCOUNT', shipping: 'SHIPPING & RETURNS',
  sealed: 'SEALED', opens: 'OPENS', countdown: 'COUNTDOWN',
  serverNote: 'SERVER-VERIFIED RELEASE — NO CLIENT CLOCK',
  privateAccess: 'PRIVATE ACCESS', hold: 'HOLD K. TO OPEN', pause: 'RELEASE TO PAUSE',
  enter: 'ENTER THE RELEASE', openRelease: 'OPEN RELEASE', openPiece: 'OPEN PIECE',
  piece: 'PIECE', selectSize: 'SELECT SIZE', sizeGuide: 'SIZE GUIDE',
  addBag: 'ADD TO BAG', added: 'ADDED TO BAG', checkout: 'CHECKOUT',
  continueViewing: 'CONTINUE VIEWING', price: 'PRICE', bagTotal: 'BAG TOTAL',
  taxes: 'TAXES AND SHIPPING CALCULATED AT CHECKOUT',
  origin: 'ORIGIN', status: 'STATUS', availability: 'AVAILABILITY',
  notConnected: 'LIVE INVENTORY — NOT CONNECTED',
  awaiting: 'RECORDS AWAITING CAPTURE', empty: 'EMPTY',
  soldOut: 'SOLD OUT', collected: 'COLLECTED', closed: 'THIS RELEASE IS CLOSED',
  sizeGone: 'THIS SIZE IS NO LONGER AVAILABLE', addFailed: 'COULD NOT ADD — RETRY',
  offline: 'OFFLINE — AVAILABILITY CANNOT BE CONFIRMED',
  notFound: 'THIS PAGE DOES NOT EXIST', errorTitle: 'SOMETHING FAILED',
  errorBody: 'The architecture stopped performing. Functionality continues below.',
  noEssentials: 'THE FOUNDATION IS BEING PREPARED',
  noArchive: 'NO RELEASE HAS BEEN ARCHIVED YET',
  bagEmpty: 'YOUR BAG IS EMPTY', sound: 'SOUND', reducedMotion: 'REDUCE MOTION',
  testData: 'TEST DATA', back: 'BACK', nextPiece: 'NEXT PIECE', previousPiece: 'PREVIOUS PIECE',
  viewRecord: 'VIEW RECORD', records: 'PHOTOGRAPHIC RECORD', commerceMode: 'COMMERCE MODE',
  chooseSize: 'CHOOSE A SIZE TO CONTINUE', testCheckout: 'CHECKOUT IS DISABLED IN TEST MODE',
  currentDrop: 'CURRENT DROP', essentials: 'PERMANENT ACCESS', archiveHistory: 'RELEASE HISTORY',
  closeIndex: 'CLOSE INDEX', home: 'CURRENT DROP', unavailable: 'UNAVAILABLE', retry: 'RETRY'
} as const;

export const ar: Record<keyof typeof en, string> = {
  dir: 'rtl', lang: 'ar',
  tagline: 'ضجيج أقل. حضور أكبر.',
  release: 'الإصدار', foundation: 'الأساسيات', threshold: 'الأرشيف',
  index: 'الفهرس', bag: 'الحقيبة', account: 'الحساب', shipping: 'الشحن والاستبدال',
  sealed: 'مختوم', opens: 'يفتح', countdown: 'العدّ التنازلي',
  serverNote: 'حالة الإصدار من الخادم — لا اعتماد على ساعة الجهاز',
  privateAccess: 'دخول خاص', hold: 'اضغط مطولاً على K.', pause: 'ارفع إصبعك للإيقاف',
  enter: 'ادخل الإصدار', openRelease: 'افتح الإصدار', openPiece: 'افتح القطعة',
  piece: 'قطعة', selectSize: 'اختر المقاس', sizeGuide: 'دليل المقاسات',
  addBag: 'أضف إلى الحقيبة', added: 'أُضيف إلى الحقيبة', checkout: 'إتمام الشراء',
  continueViewing: 'متابعة التصفح', price: 'السعر', bagTotal: 'الإجمالي',
  taxes: 'الضريبة والشحن تُحتسب عند الدفع',
  origin: 'المصدر', status: 'الحالة', availability: 'التوفر',
  notConnected: 'المخزون الحقيقي — غير متصل',
  awaiting: 'سجلات بانتظار التصوير', empty: 'فارغ',
  soldOut: 'نفدت الكمية', collected: 'مُقتناة', closed: 'أُغلق هذا الإصدار',
  sizeGone: 'هذا المقاس لم يعد متوفراً', addFailed: 'تعذّرت الإضافة — أعد المحاولة',
  offline: 'غير متصل — لا يمكن تأكيد التوفر',
  notFound: 'هذه الصفحة غير موجودة', errorTitle: 'حدث خطأ',
  errorBody: 'توقّف العرض. الوظائف الأساسية تعمل بالأسفل.',
  noEssentials: 'الأساسيات قيد التجهيز',
  noArchive: 'لم يُؤرشف أي إصدار بعد',
  bagEmpty: 'حقيبتك فارغة', sound: 'الصوت', reducedMotion: 'تقليل الحركة',
  testData: 'بيانات تجريبية', back: 'رجوع', nextPiece: 'القطعة التالية', previousPiece: 'القطعة السابقة',
  viewRecord: 'عرض السجل', records: 'السجل المصوّر', commerceMode: 'وضع الشراء',
  chooseSize: 'اختر المقاس للمتابعة', testCheckout: 'الدفع معطّل في وضع التجربة',
  currentDrop: 'الإصدار الحالي', essentials: 'وصول دائم', archiveHistory: 'سجل الإصدارات',
  closeIndex: 'إغلاق الفهرس', home: 'الإصدار الحالي', unavailable: 'غير متوفر', retry: 'أعد المحاولة'
};

export type Dict = typeof en;
export const dictionaries = { en, ar } as const;
export type Locale = keyof typeof dictionaries;
export const getDict = (l: Locale): Dict => dictionaries[l] as Dict;

export const locales = ['en', 'ar'] as const;
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
/** Route params arrive as `string`. Narrow once, at the boundary. */
export const resolveLocale = (v: string): Locale => (isLocale(v) ? v : 'en');

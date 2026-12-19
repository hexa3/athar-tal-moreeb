/* Athar in English and Arabic.
   T('English text', { vars }) returns the Arabic when the app is in Arabic, else the English.
   The English sentence is the key, so a missing translation falls back to English instead of breaking.
   test/i18n.test.js fails if any text the app shows has no Arabic. */
(function (root) {
  'use strict';
  var STORE = 'athar.lang';

  var AR = {
    // ---- header, nav, footer ----
    'Athar · Tal Moreeb camp plastic tracker': 'أثر · متتبّع بلاستيك المخيمات في تل مرعب',
    'Tal Moreeb · every camp linked to its waste': 'تل مرعب · كل مخيم مرتبط بمخلّفاته',
    'Check-in': 'التسجيل',
    'Return': 'الإرجاع',
    'Crew map': 'خريطة الفريق',
    'Survey': 'المسح',
    'Sightings': 'البلاغات',
    'User tests': 'اختبارات المستخدمين',
    'Data': 'البيانات',
    'Tour': 'جولة',
    '?': '؟',
    'Show me around': 'جولة تعريفية',
    'Switch language': 'تغيير اللغة',
    'Works offline. Data stays on this device until you export it.': 'يعمل دون إنترنت. تبقى البيانات على هذا الجهاز حتى تصدّرها.',
    '· Offline now: keep working, nothing is lost.': '· لا يوجد اتصال الآن: تابع العمل، لن يضيع شيء.',

    // ---- small words, units, time ----
    'in {n} h': 'بعد {n} س',
    '{n} min ago': 'قبل {n} دقيقة',
    '{n} h ago': 'قبل {n} س',
    '{n} h': '{n} س',
    '{n} s': '{n} ث',
    '{n} m': '{n} م',
    '{n} kg': '{n} كغ',
    '{a}×{a} m': '{a}×{a} م',
    '{x} E, {y} N': '{x} شرقاً، {y} شمالاً',
    'N ↑': 'ش ↑',
    'yes': 'نعم',
    '#': '#',
    '': '',

    // ---- statuses, zones, phases ----
    'active': 'مقيم',
    'returned': 'أعاد الأكياس',
    'partial': 'إعادة جزئية',
    'missing': 'غادر دون إعادة',
    'cleared': 'تم التنظيف',
    'pilot': 'تجريبية',
    'control': 'ضابطة',
    'baseline': 'خط الأساس',
    'after': 'بعد الإطلاق',

    // ---- compass ----
    'north': 'شمال',
    'north-east': 'شمال شرق',
    'east': 'شرق',
    'south-east': 'جنوب شرق',
    'south': 'جنوب',
    'south-west': 'جنوب غرب',
    'west': 'غرب',
    'north-west': 'شمال غرب',
    '(shamal)': '(رياح الشمال)',

    // ---- shared bits ----
    'exact permutation test ({n} arrangements)': 'اختبار تبديل دقيق ({n} ترتيباً)',
    'permutation test ({n} shuffles)': 'اختبار تبديل ({n} خلطة)',
    'Share on WhatsApp': 'مشاركة عبر واتساب',
    'Copy': 'نسخ',
    'Copied': 'تم النسخ',
    'Select and copy the text': 'حدّد النص وانسخه',
    'This device has no GPS access.': 'لا يمكن لهذا الجهاز الوصول إلى GPS.',
    'Locating…': 'جارٍ تحديد الموقع…',
    'GPS failed: {err}': 'تعذّر تحديد الموقع: {err}',
    'Located (±{n} m)': 'تم تحديد الموقع (±{n} م)',
    'Use my GPS': 'استخدم موقعي (GPS)',
    'or enter metres east / north of festival centre': 'أو أدخل المسافة بالأمتار شرق / شمال مركز المهرجان',
    'East (m)': 'شرقاً (م)',
    'North (m)': 'شمالاً (م)',
    'Cancel': 'إلغاء',
    'Back': 'رجوع',
    'Save': 'حفظ',

    // ---- table headings ----
    'Code': 'الرمز',
    'Camp': 'المخيم',
    'Status': 'الحالة',
    'Bags': 'الأكياس',
    'Checked in': 'وقت التسجيل',
    'kg': 'كغ',
    'Time': 'الوقت',
    'Bags out': 'أكياس لم تُعَد',
    'Left': 'غادر',
    'Where': 'الموقع',
    'Risk': 'الخطورة',
    'Zone': 'المنطقة',
    'Arm': 'المجموعة',
    'Size': 'المساحة',
    'Counts': 'الإحصاءات',
    'Baseline /1000m²': 'خط الأساس /1000م²',
    'After /1000m²': 'بعد الإطلاق /1000م²',
    'Change': 'التغيّر',
    'Phase': 'المرحلة',
    'Date': 'التاريخ',
    'Items': 'القطع',
    'By': 'بواسطة',
    'When': 'متى',
    'What': 'ماذا',
    'Animal': 'حيوانات',
    'Who': 'من',
    'Task': 'المهمة',
    'Result': 'النتيجة',
    'They said': 'ماذا قالوا',
    'We changed': 'ماذا غيّرنا',
    'Note': 'ملاحظة',
    'Baseline /1000 m²': 'خط الأساس /1000 م²',
    'New litter after /1000 m²': 'مخلّفات جديدة بعد الإطلاق /1000 م²',

    // ---- check-in ----
    'Camp check-in': 'تسجيل المخيم',
    'For the volunteer at the camping gate or walking the camp rows. Each camp gets a code, numbered bags and a tag. The code links the camp to whatever it leaves behind.':
      'للمتطوع عند بوابة التخييم أو أثناء المرور بين صفوف المخيمات. يحصل كل مخيم على رمز وأكياس مرقّمة وبطاقة. يربط الرمز المخيم بكل ما يتركه خلفه.',
    'Camp or family name': 'اسم المخيم أو العائلة',
    'e.g. Al Mansoori family': 'مثلاً: عائلة المنصوري',
    'Mobile for reminder (optional)': 'رقم الجوال للتذكير (اختياري)',
    'Survey zone': 'منطقة المسح',
    'none / outside zones': 'لا يوجد / خارج المناطق',
    'Tents': 'الخيام',
    'People': 'الأشخاص',
    'Expected departure': 'موعد المغادرة المتوقع',
    'Bags issued': 'الأكياس المسلَّمة',
    'Deposit taken (AED)': 'التأمين المدفوع (درهم)',
    'Camp is next to camel grazing or a herd route': 'المخيم قريب من مرعى للإبل أو من طريق القطيع',
    'Register camp and print tag': 'سجّل المخيم واطبع البطاقة',
    'Latest camps': 'آخر المخيمات',

    // ---- tag ----
    'No camp with code {code}.': 'لا يوجد مخيم بالرمز {code}.',
    'Print tag': 'اطبع البطاقة',
    'The tag lists what to pack out and the nearest disposal points: {points}.': 'تذكر البطاقة ما يجب جمعه قبل المغادرة وأقرب نقاط الجمع: {points}.',
    'The tag lists what to pack out. Add your disposal points in <a href="#/data">Data → Settings</a> so they print on every tag.': 'تذكر البطاقة ما يجب جمعه قبل المغادرة. أضيفوا نقاط الجمع من <a href="#/data">البيانات ← الإعدادات</a> لتُطبع على كل بطاقة.',
    'Next camp': 'المخيم التالي',
    'Liwa International Festival · Tal Moreeb': 'مهرجان ليوا الدولي · تل مرعب',
    '{n} bags': 'عدد الأكياس: {n}',
    'Plastic kills camels: about 1 in 100 camel deaths in the UAE (Eriksen, Wernery et al., J. Arid Environments, 2021). Bags left here reach a stomach, not a bin.':
      'البلاستيك يقتل الإبل: نحو حالة من كل 100 حالة نفوق للإبل في الإمارات (Eriksen وWernery وآخرون، J. Arid Environments، 2021). الكيس المتروك هنا ينتهي في معدة ناقة، لا في حاوية.',

    // ---- return ----
    'Bag return': 'إرجاع الأكياس',
    'At the collection point. Typing mistakes are caught: every code carries a check symbol.': 'عند نقطة التجميع. أخطاء الكتابة تُكتشف دائماً: كل رمز يحمل خانة تحقّق.',
    'Camp code on the bag or tag': 'رمز المخيم المكتوب على الكيس أو البطاقة',
    'Find camp': 'ابحث عن المخيم',
    'issued {a} · returned {b} · <b>{c} still out</b>': 'سُلِّم {a} · أُعيد {b} · <b>{c} لم تُعَد بعد</b>',
    'Bags handed in now': 'الأكياس المسلَّمة الآن',
    'Weight (kg, optional)': 'الوزن (كغ، اختياري)',
    'Extra loose items handed in': 'قطع إضافية متفرقة سُلِّمت',
    'Camp is leaving now': 'المخيم يغادر الآن',
    'Record return': 'سجّل الإرجاع',
    'The camels say shukran!': 'الإبل تقول لكم شكراً!',
    'Recent returns': 'آخر عمليات الإرجاع',
    'That code is not valid. Check the four symbols after TM-.': 'هذا الرمز غير صحيح. تحقّق من الخانات الأربع بعد ‎TM-‎.',
    '{code} is valid but not registered on this device. Import the latest data or register it.': 'الرمز {code} صحيح لكنه غير مسجّل على هذا الجهاز. استورد أحدث البيانات أو سجّله.',
    '{code}: all bags back. Refund AED {deposit} and give a raffle ticket.': '{code}: أُعيدت كل الأكياس. أعِد {deposit} درهم وسلّم تذكرة السحب.',
    '{code}: {n} bag(s) still out. Crew will be alerted when the camp leaves.': '{code}: أكياس لم تُعَد بعد: {n}. سيُنبَّه الفريق عند مغادرة المخيم.',

    // ---- map ----
    'Nothing to map yet. Camps, zones and sightings with a location appear here.': 'لا شيء على الخريطة بعد. تظهر هنا المخيمات والمناطق والبلاغات التي لها موقع.',
    '{id} (pilot zone)': '{id} (منطقة تجريبية)',
    '{id} (control zone)': '{id} (منطقة ضابطة)',
    'Sighting: {n} {what}': 'بلاغ: {n} {what}',
    '(animal contact)': '(بالقرب من حيوانات)',
    'wind {n} km/h': 'الرياح {n} كم/س',
    'Map of camps and survey zones': 'خريطة المخيمات ومناطق المسح',
    'sighting': 'بلاغ',
    'dashed red = likely drift of lost plastic': 'الخط الأحمر المتقطع = الاتجاه المرجّح لانجراف البلاستيك',

    // ---- crew ----
    'Live from Open-Meteo, {time}': 'مباشرة من Open-Meteo، {time}',
    'Entered by hand {time}': 'أُدخلت يدوياً {time}',
    'Simulation: real wind at Tal Moreeb on {time}, blowing over the sample camps': 'محاكاة: الرياح الحقيقية في تل مرعب يوم {time}، تهب على المخيمات التجريبية',
    'Simulation: replay the real wind of this festival': 'محاكاة: أعد تشغيل الرياح الحقيقية لهذا المهرجان',
    'Hourly wind at Tal Moreeb since the festival opened on 11 December, from the Open-Meteo weather model. Drag the slider or press Play: the drift arrows and the priority list follow the real wind over the sample camps.': 'رياح تل مرعب ساعة بساعة منذ افتتاح المهرجان في 11 ديسمبر، من نموذج الطقس Open-Meteo. حرّك المؤشر أو اضغط تشغيل: أسهم الانجراف وقائمة الأولوية تتبع الرياح الحقيقية فوق المخيمات التجريبية.',
    'Hour of the festival': 'ساعة من المهرجان',
    'wind {n} km/h from {dir}': 'رياح {n} كم/س من {dir}',
    'Play': 'تشغيل',
    'Pause': 'إيقاف مؤقت',
    'near grazing': 'قرب المرعى',
    'search {n} m downwind': 'ابحث على بُعد {n} م باتجاه الرياح',
    'no location': 'بلا موقع',
    'Cleared': 'تم التنظيف',
    'Crew dispatch': 'توجيه فريق التنظيف',
    'Camps that left without returning their bags, ranked by bags still out, hours since departure, wind and nearness to camels. Go to the top of the list first, before wind spreads it.':
      'المخيمات التي غادرت دون إعادة أكياسها، مرتّبة حسب عدد الأكياس غير المُعادة والساعات منذ المغادرة والرياح والقرب من الإبل. ابدأوا بأعلى القائمة قبل أن تنشر الرياح البلاستيك.',
    'camps registered': 'مخيمات مسجّلة',
    'bags returned ({a}/{b})': 'أكياس أُعيدت ({a}/{b})',
    'waste back for disposal': 'مخلّفات عادت للتخلّص السليم',
    'sites to check': 'مواقع تحتاج فحصاً',
    'Wind from': 'اتجاه الرياح (من)',
    'Wind speed (km/h)': 'سرعة الرياح (كم/س)',
    'Update wind': 'حدّث الرياح',
    'Get live wind': 'الرياح الآن',
    'Priority list': 'قائمة الأولوية',
    'No camp has left bags unaccounted for. The dunes are clean!': 'لم يترك أي مخيم أكياساً دون إعادة. الكثبان نظيفة!',
    'Crew briefing': 'رسالة للفريق',
    'Najma turns the top of this list into a short WhatsApp message for the crew, in English and Arabic.': 'تحوّل نجمة أعلى هذه القائمة إلى رسالة واتساب قصيرة للفريق، بالعربية والإنجليزية.',
    'Write the briefing': 'اكتبي الرسالة',
    'Fetching…': 'جارٍ الجلب…',
    'Wind updated: {n} km/h from {dir}.': 'تم تحديث الرياح: {n} كم/س من {dir}.',
    'Could not get live wind ({why}). Enter it by hand.': 'تعذّر جلب الرياح ({why}). أدخلها يدوياً.',
    'Need a location for live wind: {err}': 'نحتاج إلى موقع لجلب الرياح: {err}',
    'Items picked up at and downwind of {code}?': 'كم قطعة جُمعت عند {code} وفي اتجاه الرياح منه؟',
    '{code} marked cleared, {n} items collected.': 'تم تنظيف {code}، وجُمعت {n} قطعة.',

    // ---- survey ----
    'Litter survey': 'مسح المخلّفات',
    'Fixed 50 × 50 m zones near camping areas. <b>Baseline</b>: count and clear everything already there before launch. <b>After</b>: count and clear the new litter left after each busy weekend. Pilot zones get Athar bags and tags; control zones get nothing extra. Method: docs/how-we-measure.md.':
      'مناطق ثابتة مساحتها 50 × 50 م قرب أماكن التخييم. <b>خط الأساس</b>: عُدّوا ونظّفوا كل ما فيها قبل الإطلاق. <b>بعد الإطلاق</b>: عُدّوا ونظّفوا المخلّفات الجديدة بعد كل عطلة نهاية أسبوع مزدحمة. المناطق التجريبية تحصل على أكياس أثر وبطاقاته، والمناطق الضابطة لا تحصل على شيء إضافي. المنهجية: docs/how-we-measure.md.',
    'Evidence report for judges →': 'تقرير الأدلة للجنة التحكيم ←',
    'No zones yet.': 'لا توجد مناطق بعد.',
    'Record a count': 'سجّل إحصاءً',
    'baseline: count and clear before launch': 'خط الأساس: عُدّ ونظّف قبل الإطلاق',
    'after: new litter since last clearing': 'بعد الإطلاق: مخلّفات جديدة منذ آخر تنظيف',
    'Counter initials': 'الأحرف الأولى للعادّ',
    'Plastic bags': 'أكياس بلاستيك',
    'Bottles': 'قوارير',
    'Rope / twine': 'حبال / خيوط',
    'Food packaging': 'تغليف أطعمة',
    'Other plastic': 'بلاستيك آخر',
    'Save count': 'احفظ الإحصاء',
    'Add a zone': 'أضف منطقة',
    'Zone ID': 'رمز المنطقة',
    'Side length (m)': 'طول الضلع (م)',
    'Add zone': 'أضف المنطقة',
    'Needs at least one pilot and one control zone with an "after" count.': 'نحتاج إلى منطقة تجريبية واحدة ومنطقة ضابطة واحدة على الأقل لكلٍّ منهما إحصاء "بعد الإطلاق".',
    'This is unlikely to be chance.': 'من غير المرجّح أن يكون هذا صدفة.',
    'Suggestive, but more zones or weekends would make it firmer.': 'مؤشر جيد، لكن المزيد من المناطق أو عطلات نهاية الأسبوع سيجعله أقوى.',
    'Not yet distinguishable from chance: more zones or weekends needed.': 'لا يمكن تمييزه عن الصدفة بعد: نحتاج إلى مناطق أو عطلات نهاية أسبوع أكثر.',
    'Pilot zones had <b>{pct} less</b> new litter than control zones.': 'المناطق التجريبية فيها مخلّفات جديدة <b>أقل بنسبة {pct}</b> من المناطق الضابطة.',
    '<b>{a}</b> items per 1,000 m² left in pilot zones vs <b>{b}</b> in control zones ({np} v {nc} zones).':
      '<b>{a}</b> قطعة لكل 1,000 م² تُركت في المناطق التجريبية مقابل <b>{b}</b> في المناطق الضابطة ({np} مقابل {nc} مناطق).',
    'One-sided p = <b>{p}</b> by {method}; the smallest p this many zones can give is {min}.':
      'قيمة p أحادية الطرف = <b>{p}</b> باستخدام {method}؛ وأصغر قيمة p ممكنة بهذا العدد من المناطق هي {min}.',
    'Balance check: before launch, pilot zones held {a} and control zones {b} items per 1,000 m².':
      'فحص التوازن: قبل الإطلاق كان في المناطق التجريبية {a} وفي الضابطة {b} قطعة لكل 1,000 م².',
    'Measured against each zone\'s own baseline (difference-in-differences): {d} items per 1,000 m², p = {p}.':
      'مقارنةً بخط الأساس لكل منطقة (فرق الفروق): {d} قطعة لكل 1,000 م²، p = {p}.',
    'light bar = baseline (before launch), solid = new litter after weekends': 'العمود الفاتح = خط الأساس (قبل الإطلاق)، والداكن = المخلّفات الجديدة بعد العطلات',
    'items per 1,000 m²': 'قطعة لكل 1,000 م²',
    'Add a zone first.': 'أضف منطقة أولاً.',
    'Saved: {n} items in {zone} ({phase}).': 'تم الحفظ: {n} قطعة في {zone} ({phase}).',
    'Zone {id} already exists.': 'المنطقة {id} موجودة مسبقاً.',
    'Zone {id} added.': 'أُضيفت المنطقة {id}.',

    // ---- sightings ----
    'Plastic sightings': 'بلاغات البلاستيك',
    '<b>Seen plastic out in the dunes?</b> Tell the crew where. Camel owners, rangers and visitors all welcome. Sightings appear on the crew map.':
      '<b>رأيت بلاستيكاً بين الكثبان؟</b> أخبر الفريق بمكانه. نرحّب ببلاغات ملّاك الإبل والحرّاس والزوار. تظهر البلاغات على خريطة الفريق.',
    'Say it in your own words': 'قلها بكلماتك',
    'Arabic or English, typed or pasted from WhatsApp. Najma fills in the form below; you check it and press Send.':
      'بالعربية أو الإنجليزية، مكتوبة أو منسوخة من واتساب. تملأ نجمة النموذج أدناه، وأنت تراجعه وتضغط إرسال.',
    'Fill the form for me': 'املئي النموذج عني',
    'e.g. شفت أكياس كثيرة عند السياج غرب المواقف والبوش ترعى جنبها': 'مثلاً: شفت أكياس كثيرة عند السياج غرب المواقف والبوش ترعى جنبها',
    'Roughly how many': 'العدد تقريباً',
    'Reported by': 'المُبلِّغ',
    'Camels or other animals were at or eating it': 'كانت إبل أو حيوانات أخرى عنده أو تأكل منه',
    'e.g. caught on fence west of the car park': 'مثلاً: عالق في السياج غرب المواقف',
    'Send sighting': 'أرسل البلاغ',
    'In English:': 'الترجمة:',
    'Still needed: {what}. Ask the reporter, or add a GPS point below.': 'ما زلنا نحتاج: {what}. اسأل المُبلِّغ، أو أضف نقطة GPS أدناه.',
    'Sighting saved. Thank you.': 'تم حفظ البلاغ. شكراً لك.',
    'bags': 'أكياس',
    'bottles': 'قوارير',
    'rope': 'حبال',
    'food packaging': 'تغليف أطعمة',
    'mixed': 'مختلط',
    'camel owner': 'مالك إبل',
    'ranger': 'حارس محمية',
    'volunteer': 'متطوع',
    'visitor': 'زائر',
    'not stated': 'غير مذكور',

    // ---- AI ----
    'The AI assistant is off on this phone. <a href="#/data">Turn it on in Data</a>. Everything else works without it.':
      'المساعد الذكي متوقف على هذا الهاتف. <a href="#/data">شغّله من صفحة البيانات</a>. كل شيء آخر يعمل من دونه.',
    'Type or paste the message first.': 'اكتب الرسالة أو الصقها أولاً.',
    'Reading': 'نجمة تقرأ',
    'Done. Please check it before you use it.': 'تم. راجعه من فضلك قبل استخدامه.',
    'The AI key was not accepted. Check it in Data → AI assistant.': 'لم يُقبل مفتاح الذكاء الاصطناعي. تحقّق منه في البيانات ← المساعد الذكي.',
    'The AI is busy right now. Try again in a minute.': 'الذكاء الاصطناعي مشغول الآن. حاول بعد دقيقة.',
    'The AI request failed ({why}).': 'فشل طلب الذكاء الاصطناعي ({why}).',
    'The AI sent back an empty answer.': 'أعاد الذكاء الاصطناعي إجابة فارغة.',
    'The assistant declined this one. Fill the form by hand.': 'اعتذرت المساعدة عن هذا الطلب. املأ النموذج يدوياً.',
    'The answer was cut off. Try a shorter message.': 'انقطعت الإجابة. جرّب رسالة أقصر.',
    'The AI answer could not be read.': 'تعذّرت قراءة إجابة الذكاء الاصطناعي.',
    'AI is not set up on this device. Add a key in Data → AI assistant.': 'الذكاء الاصطناعي غير مُعدّ على هذا الجهاز. أضف مفتاحاً في البيانات ← المساعد الذكي.',
    'No connection. The AI needs internet; everything else works offline.': 'لا يوجد اتصال. الذكاء الاصطناعي يحتاج إلى الإنترنت، وكل شيء آخر يعمل دونه.',
    'Could not reach the AI. Check the connection and try again.': 'تعذّر الوصول إلى الذكاء الاصطناعي. تحقّق من الاتصال وحاول مجدداً.',

    // ---- user tests ----
    'Log every session where a real person uses Athar: a camping family at check-in or return, a gate or collection volunteer, a clean-up crew member, a camel owner. Record the task, whether they managed, what they said and what you changed. This log goes into the evidence report. Only log real sessions.':
      'سجّل كل جلسة يستخدم فيها شخص حقيقي تطبيق أثر: عائلة مخيّمة عند التسجيل أو الإرجاع، متطوع عند البوابة أو نقطة التجميع، عضو في فريق التنظيف، مالك إبل. دوّن المهمة، وهل نجح فيها، وماذا قال، وماذا غيّرتم. يدخل هذا السجل في تقرير الأدلة. سجّل الجلسات الحقيقية فقط.',
    'Who (no names needed)': 'من (لا حاجة للأسماء)',
    'Task given': 'المهمة المعطاة',
    'Time taken (seconds)': 'الوقت المستغرق (ثوانٍ)',
    'What they said (their words)': 'ماذا قالوا (بكلماتهم)',
    'What we changed because of it': 'ماذا غيّرنا بسببه',
    'Add test session': 'أضف جلسة اختبار',
    'No sessions logged yet. Milestone 3 needs at least 2 real people.': 'لا توجد جلسات بعد. المرحلة 3 تحتاج إلى شخصين حقيقيين على الأقل.',
    'Test session logged ({n} so far).': 'سُجّلت جلسة الاختبار (المجموع حتى الآن: {n}).',
    'Remove this session?': 'حذف هذه الجلسة؟',
    'camping family': 'عائلة مخيّمة',
    'gate / collection volunteer': 'متطوع البوابة / التجميع',
    'clean-up crew': 'فريق التنظيف',
    'festival staff': 'موظف المهرجان',
    'other': 'أخرى',
    'register a camp and print the tag': 'تسجيل مخيم وطباعة البطاقة',
    'return bags with the code': 'إرجاع الأكياس بالرمز',
    'find the next site on the crew map': 'إيجاد الموقع التالي على خريطة الفريق',
    'report a plastic sighting': 'الإبلاغ عن بلاستيك',
    'record a litter count': 'تسجيل إحصاء المخلّفات',
    'read the camp tag and explain it back': 'قراءة بطاقة المخيم وشرحها',
    'completed': 'أنجزها',
    'with help': 'بمساعدة',
    'gave up': 'توقّف',

    // ---- evidence report ----
    'Print / save as PDF': 'اطبع / احفظ PDF',
    'Athar: evidence report': 'أثر: تقرير الأدلة',
    'Tatweer Hackathon · Track 1: Environment · generated {time}': 'هاكاثون تطوير · المسار 1: البيئة · أُنشئ {time}',
    'What we protect, and what threatens it': 'ماذا نحمي، وما الذي يهدده',
    'The desert around Tal Moreeb and the camels and wildlife that graze it. The threat is plastic (bags, bottles, rope, food packaging) left at campsites during Liwa International Festival, carried by wind and eaten by camels. Plastic causes about 1% of camel deaths in the UAE, with masses of over 50 kg found in camel stomachs (Eriksen, Wernery et al., <i>Journal of Arid Environments</i>, 2021).':
      'الصحراء المحيطة بتل مرعب والإبل والحياة البرية التي ترعى فيها. والخطر هو البلاستيك (أكياس وقوارير وحبال وتغليف أطعمة) الذي يُترك في المخيمات خلال مهرجان ليوا الدولي، فتحمله الرياح وتأكله الإبل. يتسبّب البلاستيك في نحو 1% من حالات نفوق الإبل في الإمارات، وقد وُجدت كتل منه تزيد على 50 كغ في معدة الإبل (Eriksen وWernery وآخرون، <i>Journal of Arid Environments</i>، 2021).',
    'What we built': 'ماذا بنينا',
    'Every camp is registered at check-in, gets numbered bags and a tag with a camp code, and pays a refundable deposit. Returning the bags is logged against the code. Camps that leave without returning bags go to a crew map ranked by risk, with the likely wind drift, so crews reach the plastic before it spreads. Camel owners and rangers report sightings on the same map. Works offline.':
      'يُسجَّل كل مخيم عند الوصول، ويحصل على أكياس مرقّمة وبطاقة تحمل رمز المخيم، ويدفع تأميناً مستردّاً. يُسجَّل إرجاع الأكياس على الرمز نفسه. المخيمات التي تغادر دون إعادة الأكياس تظهر على خريطة الفريق مرتّبة حسب الخطورة مع الاتجاه المرجّح لانجراف البلاستيك، فيصل الفريق إليه قبل أن ينتشر. ويبلّغ ملّاك الإبل والحرّاس عن البلاستيك على الخريطة نفسها. يعمل دون إنترنت.',
    'Evidence that it reduces the harm': 'الدليل على أنه يقلّل الضرر',
    'The scheme in numbers': 'المبادرة بالأرقام',
    'bags returned ({a} of {b})': 'أكياس أُعيدت ({a} من {b})',
    'waste returned for proper disposal': 'مخلّفات أُعيدت للتخلّص السليم',
    'abandoned sites cleared by crews ({n} items)': 'مواقع متروكة نظّفها الفريق ({n} قطعة)',
    'median time from camp leaving to crew clearing': 'الوقت الوسيط من مغادرة المخيم حتى التنظيف',
    'sightings reported ({n} with animals present)': 'بلاغات ({n} منها بوجود حيوانات)',
    'Tested with real people': 'اختُبر مع أشخاص حقيقيين',
    '{n} logged session(s), {done} completed without help.': 'الجلسات المسجّلة: {n}، أُنجز منها {done} دون مساعدة.',
    'No sessions logged yet.': 'لا توجد جلسات بعد.',
    'How we measured': 'كيف قِسنا',
    '<b>Zones:</b> fixed 50 × 50 m squares next to camping areas, at least 300 m apart, paired by camp density and split into pilot and control by coin toss.':
      '<b>المناطق:</b> مربعات ثابتة مساحتها 50 × 50 م قرب أماكن التخييم، تبعد عن بعضها 300 م على الأقل، مقسّمة إلى أزواج حسب كثافة المخيمات، ثم وُزّعت بين تجريبية وضابطة بإلقاء عملة.',
    '<b>Counts:</b> walk the zone in 5 m lanes, count every plastic item bigger than a bottle cap, then remove it all. Baseline before launch; after each busy weekend.':
      '<b>الإحصاء:</b> نمشي في المنطقة بممرات عرضها 5 م، ونعدّ كل قطعة بلاستيك أكبر من غطاء القارورة، ثم نزيلها كلها. خط الأساس قبل الإطلاق، ثم بعد كل عطلة نهاية أسبوع مزدحمة.',
    '<b>Result:</b> new litter per 1,000 m², pilot vs control, with a one-sided permutation test over every way of choosing the pilot zones. Balance check and difference-in-differences shown alongside.':
      '<b>النتيجة:</b> المخلّفات الجديدة لكل 1,000 م²، التجريبية مقابل الضابطة، مع اختبار تبديل أحادي الطرف على كل طرق اختيار المناطق التجريبية. ويُعرض معها فحص التوازن وفرق الفروق.',
    '<b>Raw data:</b> CSV exports of camps, returns and every count, plus dated photos of each zone.':
      '<b>البيانات الخام:</b> ملفات CSV للمخيمات وعمليات الإرجاع وكل إحصاء، مع صور مؤرّخة لكل منطقة.',

    // ---- welcome note ----
    'New here? <a href="#" data-tour>Take the tour</a>.': 'جديد هنا؟ <a href="#" data-tour>خذ جولة</a>.',

    // ---- data ----
    'Export': 'التصدير',
    'Each phone keeps its own records. At the end of every shift, export and merge into the shared sheet (or import here on the coordinator laptop).':
      'يحتفظ كل هاتف بسجلاته. في نهاية كل مناوبة، صدّرها وادمجها في الجدول المشترك (أو استوردها هنا على حاسوب المنسّق).',
    'Full backup (JSON)': 'نسخة احتياطية كاملة (JSON)',
    'Camps CSV': 'المخيمات CSV',
    'Survey counts CSV': 'إحصاءات المسح CSV',
    'Returns CSV': 'الإرجاع CSV',
    'Import / merge': 'استيراد / دمج',
    'Merges another device\'s backup. Records already here are kept; new ones are added.': 'يدمج نسخة احتياطية من جهاز آخر. تبقى السجلات الموجودة وتُضاف الجديدة.',
    'Settings': 'الإعدادات',
    'Festival centre latitude': 'خط عرض مركز المهرجان',
    'set from first GPS fix': 'يُضبط من أول قراءة GPS',
    'Festival centre longitude': 'خط طول مركز المهرجان',
    'Deposit (AED)': 'التأمين (درهم)',
    'Return points (shown on tags)': 'نقاط الإرجاع (تظهر على البطاقات)',
    'e.g. the collection tent at the main gate': 'مثال: خيمة التجميع عند البوابة الرئيسية',
    'Bags per camp': 'عدد الأكياس لكل مخيم',
    'Event and place (top of every tag)': 'المناسبة والمكان (أعلى كل بطاقة)',
    'Save settings': 'احفظ الإعدادات',
    'Account': 'الحساب',
    'Privacy': 'الخصوصية',
    'This tag was printed from the demo. <a href="#" data-demo>Try the demo</a> to see this camp.': 'هذي البطاقة مطبوعة من النسخة التجريبية. <a href="#" data-demo>جرّب النسخة التجريبية</a> حتى تشوف هذا المخيم.',
    'Just looking around? <a href="#" data-demo>Try the demo</a> to see a sample season.': 'تبي تتفرّج بس؟ <a href="#" data-demo>جرّب النسخة التجريبية</a> وشوف موسمًا نموذجيًا.',
    'You are trying the demo. Its sample data is kept apart from real records.': 'أنت تجرّب النسخة التجريبية. بياناتها النموذجية منفصلة عن السجلات الحقيقية.',
    'Signed in as {n}. Records stay on this phone until you export them.': 'مسجّل باسم {n}. السجلات تبقى على هذا الجوال حتى تصدّرها.',
    'Start the demo again': 'ابدأ النسخة التجريبية من جديد',
    'Leave the demo': 'اخرج من النسخة التجريبية',
    'Sign out': 'تسجيل الخروج',
    'The demo is back to its sample season.': 'رجعت النسخة التجريبية لموسمها النموذجي.',
    'sample data (demo)': 'بيانات نموذجية (تجربة)',
    'The field pilot at Tal Moreeb has not started yet. This report fills in by itself as camps check in, bags come back and zones are counted.': 'التجربة الميدانية في تل مرعب لم تبدأ بعد. هذا التقرير يتعبّى بنفسه مع تسجيل المخيمات ورجوع الأكياس وعدّ المناطق.',
    '<b>Marhaba! I am Najma.</b> No camps on this phone yet. Register the first camp on the Check-in screen and everything else fills in from there.': '<b>مرحبا! أنا نجمة.</b> ما في مخيمات على هذا الجوال بعد. سجّل أول مخيم في شاشة تسجيل الوصول وكل شيء ثاني يتعبّى بعدها.',
    'Replay the tour': 'أعد الجولة',
    'Delete all data on this device': 'احذف كل البيانات على هذا الجهاز',
    'AI assistant': 'المساعد الذكي',
    'Najma reads free-text sightings (Arabic or English) and writes crew briefings. A person checks every answer before it is saved or sent. Uses an open model on Groq through the team proxy, or Claude by Anthropic with your own key. Needs internet; the rest of Athar does not.':
      'تقرأ نجمة البلاغات المكتوبة بحرية (بالعربية أو الإنجليزية) وتكتب رسائل الفريق. يراجع شخصٌ كل إجابة قبل حفظها أو إرسالها. يستخدم نموذجًا مفتوحًا على Groq عبر وسيط الفريق، أو Claude من Anthropic بمفتاحك الخاص. يحتاج إلى الإنترنت، وبقية أثر لا تحتاج إليه.',
    'Anthropic API key': 'مفتاح Anthropic API',
    'or team proxy URL': 'أو رابط خادم الفريق الوسيط',
    'The key stays on this phone and is sent only to api.anthropic.com. On shared or public devices use the team proxy instead (see proxy/README.md).':
      'يبقى المفتاح على هذا الهاتف ولا يُرسل إلا إلى api.anthropic.com. على الأجهزة المشتركة أو العامة استخدم خادم الفريق الوسيط بدلاً منه (انظر proxy/README.md).',
    'Test the connection': 'اختبر الاتصال',
    'AI assistant is on for this phone.': 'المساعد الذكي يعمل على هذا الهاتف.',
    'AI assistant is off.': 'المساعد الذكي متوقف.',
    'Testing…': 'جارٍ الاختبار…',
    'Connected. Press Save to keep it.': 'تم الاتصال. اضغط حفظ للإبقاء عليه.',
    'Merged {file}.': 'تم دمج {file}.',
    'Could not read that file: {err}': 'تعذّرت قراءة الملف: {err}',
    'Settings saved.': 'تم حفظ الإعدادات.',
    'Delete every camp, count and sighting on this device? Export first if you need them.': 'حذف كل المخيمات والإحصاءات والبلاغات على هذا الجهاز؟ صدّرها أولاً إن كنت تحتاج إليها.',
    'All data deleted.': 'تم حذف كل البيانات.',

    // ---- tour ----
    'Marhaba! I am Najma.': 'مرحبا! أنا نجمة.',
    'Athar links every camp at Tal Moreeb to the plastic it leaves, so it reaches a bin and not a camel. Let me show you where everything is. It takes about a minute.':
      'يربط أثر كل مخيم في تل مرعب بالبلاستيك الذي يتركه، ليصل إلى الحاوية لا إلى معدة ناقة. دعني أريك أين كل شيء. لن يستغرق ذلك أكثر من دقيقة.',
    'Language': 'اللغة',
    'Start the tour': 'ابدأ الجولة',
    'Skip': 'تخطَّ',
    'Next': 'التالي',
    'Finish': 'إنهاء',
    'Close the tour': 'أغلق الجولة',
    'Step {n} of {m}': 'الخطوة {n} من {m}',
    'Go to step {n}': 'انتقل إلى الخطوة {n}',
    'Use the arrow keys or swipe to move between screens.': 'استخدم مفاتيح الأسهم أو اسحب بإصبعك للتنقّل بين الشاشات.',
    'At the camping gate. Register a camp in about 30 seconds: it gets a code like TM-L2DB, numbered bags and a printable tag with a QR code.':
      'عند بوابة التخييم. سجّل المخيم في نحو 30 ثانية: يحصل على رمز مثل ‎TM-L2DB‎ وأكياس مرقّمة وبطاقة قابلة للطباعة عليها رمز QR.',
    'At the collection point, scan the tag or type the code from a bag. A mistyped code is always caught. All bags back means the deposit comes back, plus a raffle ticket.':
      'عند نقطة التجميع، امسح البطاقة أو اكتب الرمز المكتوب على الكيس. الرمز الخاطئ يُكتشف دائماً. إعادة كل الأكياس تعني استرداد التأمين وتذكرة سحب أيضاً.',
    'Camps that left without returning their bags. Red dashed arrows show where the wind has likely carried the plastic. Press Get live wind for the real wind at Tal Moreeb.':
      'المخيمات التي غادرت دون إعادة أكياسها. الأسهم الحمراء المتقطعة تُظهر أين حملت الرياح البلاستيك على الأرجح. اضغط "الرياح الآن" لجلب الرياح الفعلية في تل مرعب.',
    'The crew goes to the top first. Press Cleared when a site is done. With the AI on, Najma turns this list into a WhatsApp message for the crew.':
      'يبدأ الفريق بأعلى القائمة. اضغط "تم التنظيف" عند الانتهاء من الموقع. وعند تشغيل المساعد الذكي، تحوّل نجمة هذه القائمة إلى رسالة واتساب للفريق.',
    'The proof that it works: new litter in pilot zones vs control zones, with an honest statistical test. The evidence report is the one page we submit.':
      'الدليل على أن الفكرة تنجح: المخلّفات الجديدة في المناطق التجريبية مقابل الضابطة، مع اختبار إحصائي نزيه. تقرير الأدلة هو الصفحة الواحدة التي نقدّمها.',
    'Camel owners and rangers report plastic out in the open desert. Najma can fill this form from an Arabic WhatsApp message.':
      'يبلّغ ملّاك الإبل والحرّاس عن البلاستيك في الصحراء المفتوحة. وتستطيع نجمة ملء هذا النموذج من رسالة واتساب بالعربية.',
    'Every session with a real person goes here: who, which task, did it work, what they said and what we changed.':
      'تُسجَّل هنا كل جلسة مع شخص حقيقي: من، وأي مهمة، وهل نجحت، وماذا قال، وماذا غيّرنا.',
    'Each phone keeps its own records: export at the end of a shift and merge them here. Settings, the AI assistant and your account live here too.':
      'يحتفظ كل هاتف بسجلاته: صدّرها في نهاية المناوبة وادمجها هنا. وهنا أيضاً الإعدادات والمساعد الذكي وحسابك.',
    'That is everything!': 'هذا كل شيء!',
    'Switch between English and Arabic here any time. Press Tour to see this again. Yalla, let\'s keep the dunes clean.':
      'بدّل بين العربية والإنجليزية من هنا في أي وقت. واضغط "جولة" لتشاهدها مرة أخرى. يلا، لنحافظ على نظافة الكثبان.'
  };

  function detect() {
    try { var s = localStorage.getItem(STORE); if (s === 'ar' || s === 'en') return s; } catch (e) {}
    var nav = typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language || '']) : [];
    return /^ar\b/i.test(nav[0] || '') ? 'ar' : 'en';
  }
  var lang = detect();

  function t(s, v) {
    var out = lang === 'ar' && AR[s] != null ? AR[s] : s;
    if (v) out = out.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
    return out;
  }
  function has(s) { return AR[s] != null; }
  function set(l) {
    lang = l === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem(STORE, lang); } catch (e) {}
    apply();
  }
  /** Put the static parts of the page (html lang/dir, title, nav, footer) in the current language. */
  function apply() {
    if (typeof document === 'undefined') return;
    var h = document.documentElement;
    h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('Athar · Tal Moreeb camp plastic tracker');
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    document.querySelectorAll('[data-t-title]').forEach(function (el) { el.title = t(el.getAttribute('data-t-title')); el.setAttribute('aria-label', el.title); });
    var b = document.getElementById('langBtn');
    // the button names the language it switches to, in that language
    if (b) { b.textContent = lang === 'ar' ? 'English' : 'العربية'; b.lang = lang === 'ar' ? 'en' : 'ar'; }
  }

  root.I18N = { t: t, has: has, set: set, apply: apply, AR: AR, get lang() { return lang; } };
})(this);

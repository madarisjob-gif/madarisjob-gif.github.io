/* ============================================================================
 * MadarisJob.com — Educational & Islamic Content Hub (Public Reader + Admin CMS)
 * Storage: Supabase (`site_collections` + optional `edu-media` Storage bucket)
 * Keep existing Job Portal features, fonts, and RTL/LTR untouched.
 * ============================================================================ */
(function () {
  'use strict';

  const EDU_CONFIG_KEY = 'edu_hub_config_v1';
  const EDU_ITEMS_KEY = 'edu_hub_items_v1';
  const EDU_FILE_PREFIX = 'edu_file_';
  const STORAGE_BUCKET = 'edu-media';
  const LOCAL_CACHE_CONFIG = 'madarisjob_edu_config_cache_v1';
  const LOCAL_CACHE_ITEMS = 'madarisjob_edu_items_cache_v1';
  const LOCAL_CACHE_FILES = 'madarisjob_edu_files_cache_v1';

  const DEFAULT_PAGES = [
    {
      id: 'library',
      icon: '📖',
      core: true,
      published: true,
      order: 1,
      title: { ur: 'ڈیجیٹل کتب خانہ', ar: 'المكتبة الرقمية', en: 'Digital Library', hi: 'डिजिटल पुस्तकालय' },
      desc: {
        ur: 'مستند دینی، درسی اور علمی کتب، رسائل اور پی ڈی ایف مطالعہ گاہ',
        ar: 'كتب إسلامية ودراسية ومراجع علمية بصيغة PDF للقراءة والتحميل',
        en: 'Authentic Islamic textbooks, scholarly treatises, and PDF study books',
        hi: 'प्रामाणिक इस्लामी पुस्तकें, पाठ्यक्रम ग्रंथ और PDF पुस्तकालय'
      }
    },
    {
      id: 'training',
      icon: '🎓',
      core: true,
      published: true,
      order: 2,
      title: { ur: 'تربیتی مرکز', ar: 'مركز التدريب والتطوير', en: 'Training Center', hi: 'प्रशिक्षण केंद्र' },
      desc: {
        ur: 'اساتذۂ مدارس، ائمہ کرام، مؤذنین اور سفرا کے لیے عملی تربیتی رہنمائی',
        ar: 'دورات وبرامج تدريبية لمعلمي المدارس والأئمة والمؤذنين والمندوبين',
        en: 'Practical training guides & workshops for Madrasa teachers, Imams & Safeers',
        hi: 'मदरसा शिक्षकों, इमामों और मुअज़्ज़िनों के लिए व्यावहारिक प्रशिक्षण'
      }
    },
    {
      id: 'lectures',
      icon: '🎙️',
      core: true,
      published: true,
      order: 3,
      title: { ur: 'دروس و بیانات', ar: 'الدروس والمحاضرات', en: 'Lectures & Bayanat', hi: 'दरस और बयान' },
      desc: {
        ur: 'اصلاحی بیانات، جمعہ کے خطبات، تدریسی دروس، آڈیو اور ویڈیو مواد',
        ar: 'محاضرات تربوية وخطب جمعة ودروس علمية مسموعة ومرئية ومكتوبة',
        en: 'Islamic lectures, Jumuah sermons, audio talks, video lessons & transcripts',
        hi: 'इस्लामी बयान, जुमुआ खुत्बे, ऑडियो और वीडियो सबक़'
      }
    },
    {
      id: 'curriculum',
      icon: '📝',
      core: true,
      published: true,
      order: 4,
      title: { ur: 'تعلیمی مواد', ar: 'المناهج والمواد التعليمية', en: 'Educational Materials', hi: 'शैक्षणिक सामग्री' },
      desc: {
        ur: 'مکاتب و مدارس کا نصابِ تعلیم، تقسیمِ اوقات، امتحانی پرچے اور نوٹس',
        ar: 'مناهج التعليم وتوزيع الدروس وجداول الأوقات والاختبارات والمذكرات',
        en: 'Madrasa & Maktab syllabi, daily timetables, exam papers & study notes',
        hi: 'मदरसा और मकतब पाठ्यक्रम, समय-सारिणी, प्रश्नपत्र व नोट्स'
      }
    },
    {
      id: 'templates',
      icon: '📄',
      core: true,
      published: true,
      order: 5,
      title: { ur: 'نمونہ درخواستیں و CV', ar: 'نماذج الطلبات والسير الذاتية', en: 'Sample Applications & CV', hi: 'आवेदन व CV नमूने' },
      desc: {
        ur: 'ملازمت، امامت و رخصت کی تیار درخواستیں اور اساتذہ کے لیے معیاری CV نمونے',
        ar: 'نماذج جاهزة لطلبات التوظيف والإمامة والإجازة والسير الذاتية للمعلمين',
        en: 'Ready-to-use job/Imamat applications, leave letters, and teacher CV formats',
        hi: 'नौकरी/इमामत आवेदन पत्र, अवकाश पत्र और शिक्षक CV के तैयार प्रारूप'
      }
    },
    {
      id: 'guidance',
      icon: '🕌',
      core: true,
      published: true,
      order: 6,
      title: { ur: 'مدارس کی رہنمائی', ar: 'دليل المدارس وإدارتها', en: 'Madrasa Guidance', hi: 'मदरसा मार्गदर्शन' },
      desc: {
        ur: 'انتظامِ مدرسہ، رجسٹریشن و ریکارڈ، اساتذہ و طلبہ کے ضوابط اور تعلیمی مشورے',
        ar: 'إدارة المدارس والتنظيم الإداري ولوائح المعلمين والطلاب والاستشارات التربوية',
        en: 'Madrasa administration, governance checklists, records, and institutional best practices',
        hi: 'मदरसा प्रबंधन, प्रशासन नियम, रिकॉर्ड और शैक्षणिक मार्गदर्शन'
      }
    }
  ];

  const DEFAULT_CATEGORIES = [
    { id: 'quran_tajweed', label: { ur: 'قرآن و تجوید', ar: 'القرآن والتجويد', en: 'Quran & Tajweed', hi: 'क़ुरआन व तजवीद' } },
    { id: 'hadith_fiqh', label: { ur: 'حدیث و فقہ', ar: 'الحديث والفقه', en: 'Hadith & Fiqh', hi: 'हदीस व फ़िक़्ह' } },
    { id: 'dars_nizami', label: { ur: 'درسِ نظامی و عربی', ar: 'الدرس النظامي والعربية', en: 'Dars-e-Nizami & Arabic', hi: 'दर्स-ए-निज़ामी व अरबी' } },
    { id: 'teacher_training', label: { ur: 'تربیتِ اساتذہ و ائمہ', ar: 'تدريب المعلمين والأئمة', en: 'Teacher & Imam Training', hi: 'शिक्षक व इमाम प्रशिक्षण' } },
    { id: 'khutbat', label: { ur: 'خطبات و اصلاحی دروس', ar: 'الخطب والدروس الوعظية', en: 'Khutbahs & Sermons', hi: 'खुत्बे व बयान' } },
    { id: 'syllabus_notes', label: { ur: 'نصاب، پرچے و نوٹس', ar: 'المناهج والاختبارات', en: 'Syllabus, Exams & Notes', hi: 'पाठ्यक्रम व नोट्स' } },
    { id: 'applications_cv', label: { ur: 'درخواستیں و CV نمونے', ar: 'الطلبات والسير الذاتية', en: 'Applications & CV', hi: 'आवेदन व CV' } },
    { id: 'madrasa_admin', label: { ur: 'نظامت و رہنمائیِ مدارس', ar: 'إدارة المدارس والتوجيه', en: 'Madrasa Administration', hi: 'मदरसा प्रशासन' } }
  ];

  const CONTENT_TYPES = {
    book: { icon: '📕', label: { ur: 'کتاب / PDF', ar: 'كتاب / PDF', en: 'Book / PDF', hi: 'पुस्तक / PDF' } },
    article: { icon: '📰', label: { ur: 'مضمون / مقالہ', ar: 'مقال علمي', en: 'Article / Guide', hi: 'लेख / गाइड' } },
    course: { icon: '🎓', label: { ur: 'تربیتی کورس / گائیڈ', ar: 'برنامج تدريبي', en: 'Training Module', hi: 'प्रशिक्षण मॉड्यूल' } },
    audio: { icon: '🎧', label: { ur: 'آڈیو بیان', ar: 'ملف صوتي', en: 'Audio Lecture', hi: 'ऑडियो बयान' } },
    video: { icon: '🎬', label: { ur: 'ویڈیو درس', ar: 'درس مرئي', en: 'Video Lesson', hi: 'वीडियो पाठ' } },
    image: { icon: '🖼️', label: { ur: 'تصویر / تعلیمی چارٹ', ar: 'صورة / لوحة تعليمية', en: 'Image / Chart', hi: 'छवि / चार्ट' } },
    syllabus: { icon: '📚', label: { ur: 'نصاب / سلیبس', ar: 'منهج دراسي', en: 'Syllabus', hi: 'पाठ्यक्रम' } },
    notes: { icon: '📝', label: { ur: 'نوٹس / پرچہ جات', ar: 'مذكرات / اختبارات', en: 'Notes / Papers', hi: 'नोट्स / प्रश्नपत्र' } },
    application: { icon: '✉️', label: { ur: 'نمونہ درخواست', ar: 'نموذج طلب', en: 'Sample Application', hi: 'आवेदन पत्र' } },
    cv: { icon: '📋', label: { ur: 'نمونہ CV / بائیوڈیٹا', ar: 'نموذج سيرة ذاتية', en: 'Sample CV Format', hi: 'CV प्रारूप' } },
    guidance: { icon: '🏛️', label: { ur: 'ادارہ جاتی رہنمائی', ar: 'دليل إداري', en: 'Admin Guidance', hi: 'प्रशासन गाइड' } }
  };

  const STARTER_ITEMS = [
    {
      id: 'edu-seed-lib-1',
      pageId: 'library',
      category: 'quran_tajweed',
      type: 'book',
      lang: 'ur',
      title: 'اصولِ تجوید و مخارجِ حروف (مختصر رہنما کتابچہ)',
      titleAr: 'مختصر أصول التجويد ومخارج الحروف',
      titleEn: 'Concise Guide to Tajweed Rules & Makharij',
      description: 'حفاظ، قراء اور ناظرہ کے اساتذہ کے لیے مخارجِ حروف، صفاتِ لازمہ و عارضہ اور قواعدِ مد و غنہ کا جامع خلاصہ۔',
      author: 'ادارہ تحفیظ و تجوید — MadarisJob',
      metaInfo: 'مطالعہ وقت: 10 منٹ',
      tags: ['تجوید', 'مخارج', 'قراءت', 'حفظ'],
      body: `بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ

۱۔ مخارجِ حروف کے پانچ بنیادی مواضع:
• جوفِ دہن (منہ کا خلا): حروفِ مدہ (ا، و، ی ساکن ما قبل مناسب حرکت)
• حلق (گلا):
  - اقصیٰ حلق: ء، ہ
  - وسطِ حلق: ع، ح
  - ادنیٰ حلق: غ، خ
• لسان (زبان): ق، ک، ج، ش، ی، ض، ل، ن، ر، ط، د، ت، ص، ز، س، ظ، ذ، ث
• شفتان (دونوں ہونٹ): ف، ب، م، و
• خیشوم (ناک کا بانسہ): غنہ کے تمام مواضع (نون و میم مشدد، اخفاء، ادغام مع الغنہ)

۲۔ اساتذہ کے لیے تدریسی ہدایات:
- ابتدا میں ہر طالب علم سے حروفِ مفردہ (الف تا ی) کی الگ الگ مشق کروائیں۔
- موٹے حروف (خص ضغط قظ) کی ادائیگی میں تفرقہ واضح کریں۔
- سبق یاد کرانے سے قبل ایک مرتبہ خود بلند آواز سے صحیح مخارج کے ساتھ پڑھ کر سنائیں۔`,
      published: true,
      created_at: '2026-12-01T08:00:00.000Z',
      translations: {
        ar: {
          title: 'مختصر أصول التجويد ومخارج الحروف',
          description: 'ملخص شامل لمخارج الحروف والصفات اللازمة والعارضة وأحكام المد والغنة لمعلمي التحفيظ والناظرة.',
          author: 'قسم التحفيظ والتجويد — MadarisJob',
          metaInfo: 'مدة القراءة: 10 دقائق',
          body: `بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ\n\n١. المواضع الخمسة الأساسية لمخارج الحروف:\n• الجوف (خلاء الفم والحلق): حروف المد (ا، و، ي الساكنة المفتوح أو المضموم أو المكسور ما قبلها)\n• الحلق:\n  - أقصى الحلق: ء، هـ\n  - وسط الحلق: ع، ح\n  - أدنى الحلق: غ، خ\n• اللسان: ق، ك، ج، ش، ي، ض، ل، ن، ر، ط، د، ت، ص، ز، س، ظ، ذ، ث\n• الشفتان: ف، ب، م، و\n• الخيشوم: جميع مواضع الغنة (النون والميم المشددتان، الإخفاء، الإدغام بغنة)\n\n٢. توجيهات تعليمية للمعلمين:\n- ابدأ بتدريب كل طالب على نطق الحروف المفردة من الألف إلى الياء.\n- وضّح الفارق في نطق حروف الاستعلاء (خص ضغط قظ).\n- اقرأ الدرس أولاً بصوت واضح وبمخارج صحيحة قبل تكليف الطالب بالحفظ.`
        },
        en: {
          title: 'Concise Guide to Tajweed Rules & Makharij',
          description: 'A practical summary of letter articulation points (Makharij), essential characteristics, Madd, and Ghunnah for Hifz & Nazra teachers.',
          author: 'Tajweed & Hifz Wing — MadarisJob',
          metaInfo: 'Reading time: 10 min',
          body: `Bismillahir Rahmanir Rahim\n\n1. The Five Primary Articulation Regions (Makharij):\n• Al-Jawf (Oral & throat cavity): Madd letters (Alif, Waw, Ya with matching preceding vowels)\n• Al-Halq (Throat):\n  - Deepest throat: Hamza (ء), Ha (ه)\n  - Middle throat: Ayn (ع), Ha (ح)\n  - Upper throat: Ghayn (غ), Kha (خ)\n• Al-Lisan (Tongue): Qaf, Kaf, Jeem, Sheen, Ya, Dad, Lam, Nun, Ra, Ta, Dal, Ta, Sad, Zay, Seen, Zha, Dhal, Tha\n• Ash-Shafatan (Both Lips): Fa, Ba, Meem, Waw\n• Al-Khayshum (Nasal Passage): All Ghunnah positions (Mushaddad Nun/Meem, Ikhfa, Idgham with Ghunnah)\n\n2. Teaching Guidelines for Teachers:\n- Practice individual letters (Alif to Ya) clearly with each student at the start.\n- Emphasize distinction of heavy/elevated letters (خص ضغط قظ).\n- Recite each lesson aloud with accurate Makharij before asking students to memorize.`
        },
        hi: {
          title: 'तजवीद और मख़ारिज-ए-हुरूफ़ की संक्षिप्त गाइड',
          description: 'हिफ़्ज़, क़ारी और नाज़िरा शिक्षकों के लिए मख़ारिज-ए-हुरूफ़, सिफ़ात और मद्द व ग़ुन्ना के नियमों का सरल सारांश।',
          author: 'तजवीद व हिफ़्ज़ विभाग — MadarisJob',
          metaInfo: 'पढ़ने का समय: 10 मिनट',
          body: `बिस्मिल्लाहिर रहमानिर रहीम\n\n1. मख़ारिज-ए-हुरूफ़ के पाँच मुख्य स्थान:\n• जौफ़-ए-दहन (मुँह का खाली भाग): हुरूफ़-ए-मद्दा (अलिफ़, वाव, या)\n• हल्क़ (गला):\n  - अक़्सा हल्क़ (निचला भाग): ء، ہ\n  - वस्त-ए-हल्क़ (मध्य भाग): ع، ح\n  - अदना हल्क़ (ऊपरी भाग): غ، خ\n• लिसान (ज़बान): ق، ك، ج، ش، ي، ض، ل، ن، ر، ط، د، ت، ص، ز، س، ظ، ذ، ث\n• शफ़तान (दोनों होंठ): ف، ب، م، و\n• ख़ैशूम (नाक का बाँसा): ग़ुन्ना के सभी स्थान (नून व मीम मुशद्दद, इख़्फ़ा, इदग़ाम)\n\n2. शिक्षकों के लिए निर्देश:\n- शुरुआत में प्रत्येक छात्र से अलग-अलग हुरूफ़ (अलिफ़ से या तक) का अभ्यास कराएँ।\n- मोटे हुरूफ़ (خص ضغط قظ) के उच्चारण का अंतर स्पष्ट करें।\n- सबक़ याद कराने से पहले स्वयं सही मख़ारिज के साथ ऊँची आवाज़ में पढ़कर सुनाएँ।`
        }
      }
    },
    {
      id: 'edu-seed-train-1',
      pageId: 'training',
      category: 'teacher_training',
      type: 'course',
      lang: 'ur',
      title: 'مدرسہ و مکتب کے کامیاب استاد کے 7 عملی اصول',
      titleAr: 'سبعة مبادئ عملية للمعلم الناجح في المدارس الدينية',
      titleEn: '7 Practical Principles for Effective Madrasa & Maktab Teaching',
      description: 'نئے اور تجربہ کار اساتذہ کے لیے کلاس روم مینجمنٹ، طلبہ کی تربیت، یومیہ ڈائری اور والدین سے رابطے کا مکمل لائحۂ عمل۔',
      author: 'شعبۂ تربیتِ معلمین — MadarisJob',
      metaInfo: 'تربیتی ماڈول #1',
      tags: ['تربیت اساتذہ', 'تدریس', 'نظم و ضبط'],
      body: `۱۔ اخلاصِ نیت اور شفقت:
طالب علم کے ساتھ نبوی اسلوبِ تعلیم اپنائیں؛ سختی کے بجائے حکمت، دعا اور حوصلہ افزائی سے دل جیتیں۔

۲۔ پیشگی تیاری (مطالعہ قبل از درس):
ہر گھنٹی سے پہلے متعلقہ کتاب یا سبق کا کم از کم 15 منٹ مطالعہ اور مشکل الفاظ کی نشاندہی کریں۔

۳۔ طلبہ کی سطح کے مطابق تقسیم:
حفظ و ناظرہ کے طلبہ کو یادداشت کی صلاحیت کے مطابق تین درجات میں تقسیم کر کے سبق، سبقی اور منزل کا ہدف طے کریں۔

۴۔ یومیہ حاضری اور پیش رفت رجسٹر:
ہر طالب علم کی روزانہ سنائی گئی مقدار (رکوع/سطور) اور غیر حاضری کی وجہ تحریری طور پر درج کریں۔

۵۔ ہفتہ وار تکرار اور ماہانہ جائزہ:
جمعرات کو گزشتہ پورے ہفتے کا اعادہ اور مہینے کے آخر میں مختصر زبانی/تحریری امتحان لازمی رکھیں۔`,
      published: true,
      created_at: '2026-12-02T08:00:00.000Z',
      translations: {
        ar: {
          title: 'سبعة مبادئ عملية للمعلم الناجح في المدارس الدينية',
          description: 'خطة عملية للمعلمين الجدد والقدامى في إدارة الصف وتربية الطلاب والسجل اليومي والتواصل مع أولياء الأمور.',
          author: 'قسم تدريب المعلمين — MadarisJob',
          metaInfo: 'الوحدة التدريبية #1',
          body: `١. إخلاص النية والرفق:\nاتبع الأسلوب النبوي في التعليم؛ فاكسب قلوب الطلاب بالحكمة والدعاء والتشجيع بدلاً من القسوة.\n\n٢. التحضير المسبق (المطالعة قبل الدرس):\nطالع الكتاب أو الدرس لمدة ١٥ دقيقة على الأقل قبل الحصة وحدد الكلمات الصعبة.\n\n٣. تقسيم الطلاب حسب مستواهم:\nقسّم طلاب التحفيظ والناظرة إلى ثلاث فئات حسب قوة الحفظ وحدد لكل فئة أهداف الدرس الجديد والسبقي والمنزل.\n\n٤. سجل الحضور والتقدم اليومي:\nدوّن يومياً مقدار ما قرأه كل طالب وسبب الغياب كتابةً.\n\n٥. المراجعة الأسبوعية والاختبار الشهري:\nخصّص يوم الخميس لمراجعة الأسبوع كاملاً وأجرِ اختباراً شفهياً أو تحريرياً في نهاية كل شهر.`
        },
        en: {
          title: '7 Practical Principles for Effective Madrasa & Maktab Teaching',
          description: 'Actionable playbook for classroom management, student tarbiyat, daily progress logs, and parent communication.',
          author: 'Teacher Training Wing — MadarisJob',
          metaInfo: 'Training Module #1',
          body: `1. Sincerity of Intention & Compassion:\nAdopt the Prophetic teaching style—win students’ hearts with wisdom, dua, and encouragement rather than harshness.\n\n2. Advance Preparation:\nReview every lesson for at least 15 minutes before class and note difficult vocabulary ahead of time.\n\n3. Grouping by Student Ability:\nDivide Hifz and Nazra learners into three ability tiers with tailored targets for Sabaq, Sabqi, and Manzil.\n\n4. Daily Attendance & Progress Register:\nRecord daily lines/Ruku recited by each student along with documented attendance notes.\n\n5. Weekly Revision & Monthly Assessment:\nDedicate Thursdays to full weekly revision and hold a brief oral or written test at month-end.`
        },
        hi: {
          title: 'मदरसा व मकतब के सफल शिक्षक के 7 व्यावहारिक सिद्धांत',
          description: 'नए और अनुभवी शिक्षकों के लिए कक्षा प्रबंधन, छात्रों की तरबियत, दैनिक डायरी और अभिभावकों से संवाद की कार्ययोजना।',
          author: 'शिक्षक प्रशिक्षण विभाग — MadarisJob',
          metaInfo: 'प्रशिक्षण मॉड्यूल #1',
          body: `1. नेक नीयत और शफ़क़त (करुणा):\nनबवी शिक्षण शैली अपनाएँ; सख़्ती के बजाय हिकमत, दुआ और प्रोत्साहन से छात्रों का दिल जीतें।\n\n2. पूर्व तैयारी (पढ़ाने से पहले अध्ययन):\nहर घंटी से पहले कम से कम 15 मिनट किताब या सबक़ का अध्ययन करें और कठिन शब्दों को चिह्नित करें।\n\n3. छात्रों के स्तर के अनुसार विभाजन:\nहिफ़्ज़ व नाज़िरा के छात्रों को स्मरण क्षमता के अनुसार तीन स्तरों में बाँटकर सबक़, सबक़ी और मंज़िल का लक्ष्य तय करें।\n\n4. दैनिक उपस्थिति और प्रगति रजिस्टर:\nप्रतिदिन हर छात्र द्वारा सुनाई गई मात्रा (रुकू/पंक्तियाँ) और अनुपस्थिति का कारण लिखित में दर्ज करें।\n\n5. साप्ताहिक दोहराव और मासिक समीक्षा:\nगुरुवार को पूरे सप्ताह की दोहराई और महीने के अंत में संक्षिप्त मौखिक/लिखित परीक्षा अवश्य रखें।`
        }
      }
    },
    {
      id: 'edu-seed-lec-1',
      pageId: 'lectures',
      category: 'khutbat',
      type: 'article',
      lang: 'ur',
      title: 'خطبۂ جمعہ کی تیاری اور عوامی اصلاح کا مؤثر انداز',
      titleAr: 'منهج إعداد خطبة الجمعة المؤثرة وإصلاح المجتمع',
      titleEn: 'Preparing Impactful Jumuah Khutbahs for Community Reform',
      description: 'ائمہ و خطباء کرام کے لیے موضوعات کے انتخاب، قرآنی آیات و احادیث کے استشہاد اور وقت کی رعایت کے رہنما نکات۔',
      author: 'شعبۂ خطابت و امامت — MadarisJob',
      metaInfo: 'بیان / خطابت گائیڈ',
      tags: ['خطابت', 'جمعہ', 'امامت', 'بیان'],
      body: `کامیاب خطبۂ جمعہ کے بنیادی ارکان:
۱۔ مختصر، جامع اور موقع کی مناسبت سے موضوع (مثلاً: حقوقِ والدین، معاملات کی صفائی، اولاد کی دینی تربیت، سوشل میڈیا کے آداب)۔
۲۔ مستند آیاتِ قرآنیہ اور صحیح احادیثِ مبارکہ کا حوالہ، ضعیف یا غیر مستند قصوں سے مکمل اجتناب۔
۳۔ بیان کی مدت (عموماً 20 سے 25 منٹ) تاکہ ملازمین، طلبہ اور معذور حضرات کو آسانی رہے۔
۴۔ عربی خطبہ واضح، مسنون الفاظ اور درست اعراب کے ساتھ پڑھنا۔`,
      published: true,
      created_at: '2026-12-03T08:00:00.000Z',
      translations: {
        ar: {
          title: 'منهج إعداد خطبة الجمعة المؤثرة وإصلاح المجتمع',
          description: 'إرشادات للأئمة والخطباء حول اختيار الموضوع والاستدلال بالقرآن والسنة الصحيحة ومراعاة الوقت.',
          author: 'قسم الخطابة والإمامة — MadarisJob',
          metaInfo: 'دليل الخطابة والبيان',
          body: `الركائز الأساسية لخطبة الجمعة الناجحة:\n١. موضوع موجز وجامع ومناسب للحال (مثل: بر الوالدين، الأمانة في المعاملات، تربية الأبناء، آداب وسائل التواصل).\n٢. الاستشهاد بآيات القرآن الكريم والأحاديث الصحيحة، والابتعاد التام عن الروايات الضعيفة.\n٣. الاعتدال في مدة البيان (عادة ٢٠ إلى ٢٥ دقيقة) تيسيراً للموظفين والطلاب وكبار السن.\n٤. قراءة الخطبة العربية بوضوح وألفاظ مسنونة وضبط سليم.`
        },
        en: {
          title: 'Preparing Impactful Jumuah Khutbahs for Community Reform',
          description: 'Guidance for Imams & Khateebs on topic selection, Quran & authentic Hadith citations, and time balance.',
          author: 'Khutbah & Imamat Desk — MadarisJob',
          metaInfo: 'Sermon Guide',
          body: `Core Pillars of an Effective Jumuah Sermon:\n1. Concise, relevant topic (e.g., rights of parents, honesty in trade, children’s Islamic upbringing, social media etiquette).\n2. Grounded strictly in Quranic verses and authentic Hadith, completely avoiding weak or unverified stories.\n3. Balanced duration (typically 20–25 minutes) out of consideration for working attendees, students, and elders.\n4. Clear, sunnah-based Arabic Khutbah delivered with accurate pronunciation and pauses.`
        },
        hi: {
          title: 'प्रभावशाली जुमुआ ख़ुत्बे की तैयारी और सामाजिक सुधार',
          description: 'इमाम व ख़तीब हज़रात के लिए विषय चयन, क़ुरआन व सही हदीस के संदर्भ और समय प्रबंधन के मुख्य बिंदु।',
          author: 'ख़िताबत व इमामत विभाग — MadarisJob',
          metaInfo: 'बयान / ख़िताबत गाइड',
          body: `सफल जुमुआ ख़ुत्बे के बुनियादी स्तंभ:\n1. संक्षिप्त, सारगर्भित और समय के अनुकूल विषय (जैसे: माता-पिता के अधिकार, लेन-देन की ईमानदारी, बच्चों की तरबियत, सोशल मीडिया के आदाब)।\n2. प्रमाणित क़ुरआनी आयतों और सही हदीसों का संदर्भ; कमज़ोर या अप्रमाणित क़िस्सों से पूर्ण परहेज़।\n3. बयान की संतुलित अवधि (आमतौर पर 20 से 25 मिनट) ताकि नौकरीपेशा लोगों, छात्रों और बुज़ुर्गों को आसानी रहे।\n4. अरबी ख़ुत्बा स्पष्ट, मसनून शब्दों और सही उच्चारण के साथ पढ़ना।`
        }
      }
    },
    {
      id: 'edu-seed-curr-1',
      pageId: 'curriculum',
      category: 'syllabus_notes',
      type: 'syllabus',
      lang: 'ur',
      title: 'شعبۂ حفظ و ناظرہ کا سالانہ تقسیمِ نصاب اور یومیہ نظام الاوقات',
      titleAr: 'المنهج السنوي والجدول اليومي لقسم التحفيظ والناظرة',
      titleEn: 'Annual Hifz & Nazra Curriculum and Daily Timetable',
      description: 'فجر سے عشاء تک مکاتب اور رہائشی مدارس کے لیے متوازن یومیہ ٹائم ٹیبل اور ناظرہ تا حفظِ مکمل کا سالانہ منصوبہ۔',
      author: 'مجلسِ نصابِ تعلیم — MadarisJob',
      metaInfo: 'نصاب و نظام الاوقات',
      tags: ['نصاب', 'ٹائم ٹیبل', 'حفظ', 'ناظرہ'],
      body: `مثالی یومیہ نظام الاوقات (رہائشی شعبۂ حفظ):
• فجر تا ناشتہ: نیا سبق کی تیاری اور پختگی (1.5 گھنٹہ)
• صبح 8:00 تا 11:30: سبق سنانا + سبقی دہرانا + دینیات / اردو / حساب
• دوپہر 11:30 تا ظہر: کھانا اور قیلولہ
• بعدِ ظہر تا عصر: منزل (آموختہ) دہرانا
• بعدِ مغرب تا عشاء: اگلے دن کے سبق کا کچا مطالعہ اور نماز و دعاؤں کی مشق

نوٹ: Admin ڈیش بورڈ سے آپ اپنے مدرسے کا مکمل PDF نصاب یہاں اپلوڈ کر سکتے ہیں۔`,
      published: true,
      created_at: '2026-12-04T08:00:00.000Z',
      translations: {
        ar: {
          title: 'المنهج السنوي والجدول اليومي لقسم التحفيظ والناظرة',
          description: 'جدول يومي متوازن من الفجر إلى العشاء للمكاتب والمدارس الداخلية وخطة سنوية من الناظرة إلى إتمام الحفظ.',
          author: 'مجلس المناهج التعليمية — MadarisJob',
          metaInfo: 'المناهج والجدول',
          body: `الجدول اليومي المثالي (لقسم التحفيظ الداخلي):\n• من الفجر إلى الفطور: حفظ الدرس الجديد وإتقانه (١.٥ ساعة)\n• من ٨:٠٠ إلى ١١:٣٠ صباحاً: تسميع الدرس الجديد والسبقي + الدروس الدينية والحساب واللغة\n• من ١١:٣٠ إلى الظهر: الغداء والقيلولة\n• بعد الظهر إلى العصر: مراجعة المنزل (المحفوظ القديم)\n• بعد المغرب إلى العشاء: تحضير درس الغد وأداء الصلوات والأذكار\n\nملاحظة: يمكن للمشرف رفع ملف المنهج PDF الكامل لمدرستكم من لوحة الإدارة.`
        },
        en: {
          title: 'Annual Hifz & Nazra Curriculum and Daily Timetable',
          description: 'Balanced Fajr-to-Isha daily schedule for residential madrasas & makatib with annual Hifz progression.',
          author: 'Curriculum Council — MadarisJob',
          metaInfo: 'Syllabus & Timetable',
          body: `Model Daily Schedule (Residential Hifz Section):\n• Fajr to Breakfast: Memorizing and perfecting the new lesson (1.5 hrs)\n• 8:00 AM to 11:30 AM: Listening to Sabaq + Sabqi revision + Deeniyat / Urdu / Maths\n• 11:30 AM to Zuhr: Lunch and midday rest (Qaylulah)\n• After Zuhr to Asr: Manzil (long-term revision)\n• Maghrib to Isha: Previewing next day’s lesson, prayers, and Sunnah duas\n\nNote: Admins can upload their institution’s full syllabus PDF directly from the Admin Dashboard.`
        },
        hi: {
          title: 'हिफ़्ज़ व नाज़िरा विभाग का वार्षिक पाठ्यक्रम व दैनिक समय-सारिणी',
          description: 'फ़ज्र से इशा तक मकतबों और आवासीय मदरसों के लिए संतुलित दैनिक टाइम-टेबल और वार्षिक योजना।',
          author: 'शैक्षणिक पाठ्यक्रम परिषद — MadarisJob',
          metaInfo: 'पाठ्यक्रम व समय-सारिणी',
          body: `आदर्श दैनिक समय-सारिणी (आवासीय हिफ़्ज़ विभाग):\n• फ़ज्र से नाश्ता: नए सबक़ की तैयारी और पक्का करना (1.5 घंटे)\n• सुबह 8:00 से 11:30: सबक़ सुनाना + सबक़ी दोहराव + दीनियात / उर्दू / गणित\n• दोपहर 11:30 से ज़ुहर: भोजन और क़ैलूला (दोपहर का आराम)\n• ज़ुहर से अस्र: मंज़िल (पुराना याद किया हुआ भाग) दोहराना\n• मग़रिब से इशा: अगले दिन के सबक़ की प्रारंभिक तैयारी और नमाज़ व दुआओं का अभ्यास\n\nनोट: एडमिन डैशबोर्ड से आप अपने मदरसे का पूरा PDF पाठ्यक्रम यहाँ अपलोड कर सकते हैं।`
        }
      }
    },
    {
      id: 'edu-seed-tpl-1',
      pageId: 'templates',
      category: 'applications_cv',
      type: 'application',
      lang: 'ur',
      title: 'مدرسہ یا مسجد میں ملازمت / امامت کی رسمی درخواست (کاپی کے لیے تیار)',
      titleAr: 'نموذج طلب توظيف لمعلم أو إمام في مدرسة أو مسجد',
      titleEn: 'Formal Job / Imamat Application Letter (Ready to Copy)',
      description: 'مہتمم صاحب یا مسجد کمیٹی کے نام باادب اور معیاری درخواست برائے تقرری استادِ مدرسہ / امام و خطیب۔',
      author: 'ڈرافٹنگ ڈیسک — MadarisJob',
      metaInfo: 'تقرری درخواست فارم',
      tags: ['درخواست', 'ملازمت', 'امامت', 'نمونہ'],
      body: `بخدمتِ جناب مہتمم صاحب / صدرِ محترم مسجد کمیٹی،
مدرسہ / جامع مسجد: [ادارے کا نام و شہر لکھیں]

السلام علیکم ورحمۃ اللہ وبرکاتہ،
گزارش ہے کہ مجھے MadarisJob.com کے ذریعے معلوم ہوا کہ آپ کے موقر ادارے میں [عہدہ: استادِ حفظ / عالمِ درسِ نظامی / امام و خطیب] کی خدمت خالی ہے۔

بندہ نے [ادارے کا نام] سے [حفظ و تجوید / عالمیت و فضیلت] کی تکمیل کی ہے اور گزشتہ [تعداد] سال سے [تدریس / امامت و خطابت] کی خدمت انجام دے رہا ہے۔ بندہ خوش الحانی، پابندیِ وقت اور اخلاص کے ساتھ ادارے کے جملہ ضوابط کے مطابق خدمت انجام دینے کے لیے تیار ہے۔

امید ہے کہ بندہ کو ملاقات اور خدمت کا موقع عطا فرمائیں گے۔ جزاکم اللہ خیراً۔

والسلام
نام: [آپ کا مکمل نام]
فون / واٹس ایپ: [آپ کا نمبر]
پتہ: [شہر / ضلع و صوبہ]`,
      published: true,
      created_at: '2026-12-05T08:00:00.000Z',
      translations: {
        ar: {
          title: 'نموذج طلب توظيف لمعلم أو إمام في مدرسة أو مسجد',
          description: 'صيغة رسمية ومؤدبة موجّهة إلى مدير المدرسة أو رئيس لجنة المسجد للتقدم لوظيفة معلم أو إمام وخطيب.',
          author: 'مكتب الصياغة — MadarisJob',
          metaInfo: 'نموذج طلب تعيين',
          body: `المكرم فضيلة مدير المدرسة / رئيس لجنة المسجد الموقر،\nالمدرسة / المسجد الجامع: [اكتب اسم المؤسسة والمدينة]\n\nالسلام عليكم ورحمة الله وبركاته،\nأفيدكم علماً بأني اطلعت عبر موقع MadarisJob.com على وجود شاغر لوظيفة [المسمى: معلم تحفيظ / أستاذ الدرس النظامي / إمام وخطيب] في مؤسستكم الموقرة.\n\nوقد أتممت دراسة [الحفظ والتجويد / العالمية والفضيلة] في [اسم المؤسسة]، ولدي خبرة لمدة [العدد] سنوات في مجال [التدريس / الإمامة والخطابة]. وأنا على أتم الاستعداد لأداء الخدمة بإخلاص وانضباط وفق أنظمة مؤسستكم.\n\nأرجو التكرم بمنحي فرصة المقابلة والخدمة لديكم. وجزاكم الله خيراً.\n\nوالسلام عليكم\nالاسم: [اسمك الكامل]\nالجوال / واتساب: [رقمك]\nالعنوان: [المدينة / المنطقة]`
        },
        en: {
          title: 'Formal Job / Imamat Application Letter (Ready to Copy)',
          description: 'Polite, standard application letter addressed to the Madrasa Principal or Mosque Committee for Teacher/Imam roles.',
          author: 'Drafting Desk — MadarisJob',
          metaInfo: 'Application Letter',
          body: `To Respected Mohtamim / President of Mosque Committee,\nMadrasa / Jama Masjid: [Institution Name & City]\n\nAssalamu Alaikum wa Rahmatullahi wa Barakatuh,\nWith due respect, I learned through MadarisJob.com about an opening for [Role: Hifz Teacher / Alim / Imam & Khateeb] at your esteemed institution.\n\nI completed my [Hifz & Tajweed / Alimiyat & Fazilat] from [Institution Name] and possess [Number] years of experience in [Teaching / Imamat & Khutbah]. I am ready to serve with sincerity, punctuality, and full adherence to institutional rules.\n\nI kindly request an opportunity for an interview and service at your institution. Jazakumullahu Khayran.\n\nWassalam,\nName: [Your Full Name]\nPhone / WhatsApp: [Your Number]\nAddress: [City / District & State]`
        },
        hi: {
          title: 'मदरसा या मस्जिद में नौकरी / इमामत का औपचारिक आवेदन पत्र',
          description: 'मोहतमिम साहब या मस्जिद कमेटी के नाम मदरसा शिक्षक / इमाम व ख़तीब पद के लिए मानक आवेदन पत्र।',
          author: 'ड्राफ़्टिंग डेस्क — MadarisJob',
          metaInfo: 'नियुक्ति आवेदन पत्र',
          body: `सेवा में, श्रीमान मोहतमिम साहब / माननीय अध्यक्ष मस्जिद कमेटी,\nमदरसा / जामा मस्जिद: [संस्था का नाम व शहर]\n\nअस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुह,\nनिवेदन है कि मुझे MadarisJob.com के माध्यम से ज्ञात हुआ कि आपकी प्रतिष्ठित संस्था में [पद: हिफ़्ज़ शिक्षक / आलिम / इमाम व ख़तीब] का स्थान रिक्त है।\n\nमैंने [संस्था का नाम] से [हिफ़्ज़ व तजवीद / आलिमियत व फ़ज़ीलत] की शिक्षा पूरी की है और पिछले [संख्या] वर्षों से [शिक्षण / इमामत व ख़िताबत] की सेवा दे रहा हूँ। मैं निष्ठा, समय की पाबंदी और संस्था के नियमों के अनुसार सेवा करने के लिए तैयार हूँ।\n\nआशा है कि आप मुझे साक्षात्कार और सेवा का अवसर प्रदान करेंगे। जज़ाकुमुल्लाहु ख़ैरा।\n\nभवदीय,\nनाम: [आपका पूरा नाम]\nफ़ोन / व्हाट्सएप: [आपका नंबर]\nपता: [शहर / ज़िला व राज्य]`
        }
      }
    },
    {
      id: 'edu-seed-tpl-2',
      pageId: 'templates',
      category: 'applications_cv',
      type: 'cv',
      lang: 'ur',
      title: 'استادِ مدرسہ / امام و خطیب کا معیاری CV (بائیوڈیٹا) فارمیٹ',
      titleAr: 'نموذج السيرة الذاتية للمعلمين والأئمة',
      titleEn: 'Standard Resume / CV Template for Madrasa Teachers & Imams',
      description: 'اپنی تعلیمی اسناد، تدریسی یا امامت کا تجربہ، مہارتیں اور حوالہ جات ترتیب سے پیش کرنے کا تیار اردو CV نمونہ۔',
      author: 'کیریئر گائیڈ — MadarisJob',
      metaInfo: 'CV / بائیوڈیٹا فارمیٹ',
      tags: ['CV', 'بائیوڈیٹا', 'اساتذہ', 'ائمہ'],
      body: `================ ذاتی و تعلیمی کوائف (CV) ================
• مکمل نام: [مولانا / حافظ / قاری ...]
• تاریخِ پیدائش / عمر: [سال]
• مستقل پتہ: [شہر، ضلع، صوبہ، ملک]
• رابطہ فون و واٹس ایپ: [نمبر]

【 تعلیمی اسناد 】
۱۔ حفظِ قرآن مع تجوید: [مدرسے کا نام و سن]
۲۔ دورۂ حدیث / فضیلت: [دارالعلوم کا نام و سن]
۳۔ عصری تعلیم (اگر ہو): [بی اے / ایم اے / کمپیوٹر ڈپلومہ]

【 تدریسی / امامت کا تجربہ 】
• [ادارے / مسجد کا نام] — [عہدہ] ([مدت، مثلاً 2021 تا 2025])
• اہم خدمات: [حفظِ قرآن، کتبِ درسِ نظامی، خطابتِ جمعہ، مکتب تدریس]

【 اہم مہارتیں 】
• عربی، اردو اور [انگریزی/ہندی] میں درس و تحریر کی صلاحیت
• طلبہ کی اخلاقی تربیت اور کمپیوٹر/دفتری ریکارڈ کا انتظام

【 حوالہ جات (References) 】
• [استادِ محترم / سابق مہتمم صاحب کا نام اور فون]`,
      published: true,
      created_at: '2026-12-06T08:00:00.000Z',
      translations: {
        ar: {
          title: 'نموذج السيرة الذاتية للمعلمين والأئمة',
          description: 'نموذج سيرة ذاتية احترافي لترتيب المؤهلات العلمية والخبرة التدريسية أو الإمامة والمهارات والمراجع.',
          author: 'دليل المسار المهني — MadarisJob',
          metaInfo: 'نموذج سيرة ذاتية',
          body: `================ البيانات الشخصية والعلمية (CV) ================\n• الاسم الكامل: [الشيخ / الحافظ / القارئ ...]\n• تاريخ الميلاد / العمر: [سنة]\n• العنوان الدائم: [المدينة، المنطقة، الدولة]\n• الجوال والواتساب: [الرقم]\n\n【 المؤهلات العلمية 】\n١. حفظ القرآن مع التجويد: [اسم المدرسة والسنة]\n٢. دورة الحديث / الفضيلة: [اسم الجامعة والسنة]\n٣. التعليم العصري (إن وجد): [البكالوريوس / الماجستير / الحاسوب]\n\n【 الخبرة في التدريس / الإمامة 】\n• [اسم المدرسة / المسجد] — [المسمى] ([الفترة، مثال ٢٠٢١ إلى ٢٠٢٥])\n• أبرز الخدمات: [تحفيظ القرآن، تدريس الكتب النظامية، خطبة الجمعة، تعليم المكتب]\n\n【 المهارات الأساسية 】\n• إجادة التدريس والكتابة بالعربية والأردية و[الإنجليزية/الهندية]\n• تربية الطلاب الأخلاقية وإدارة السجلات المكتبية والحاسوب\n\n【 المعرّفون (References) 】\n• [اسم الأستاذ الفاضل / المدير السابق ورقم الهاتف]`
        },
        en: {
          title: 'Standard Resume / CV Template for Madrasa Teachers & Imams',
          description: 'Structured CV template to present your Islamic degrees, teaching or Imamat experience, key skills, and references.',
          author: 'Career Guide — MadarisJob',
          metaInfo: 'CV / Resume Template',
          body: `================ PERSONAL & ACADEMIC PROFILE (CV) ================\n• Full Name: [Maulana / Hafiz / Qari ...]\n• Date of Birth / Age: [Years]\n• Permanent Address: [City, District, State, Country]\n• Phone & WhatsApp: [Number]\n\n[ ACADEMIC QUALIFICATIONS ]\n1. Hifz-ul-Quran with Tajweed: [Madrasa Name & Year]\n2. Dawrah-e-Hadith / Fazilat: [Darul Uloom Name & Year]\n3. Modern Education (if any): [B.A. / M.A. / Computer Diploma]\n\n[ TEACHING / IMAMAT EXPERIENCE ]\n• [Institution / Mosque Name] — [Role] ([Duration, e.g., 2021 to 2025])\n• Key Services: [Quran Hifz, Dars-e-Nizami Books, Jumuah Khutbah, Maktab Teaching]\n\n[ CORE SKILLS ]\n• Proficient in teaching & writing in Arabic, Urdu & [English/Hindi]\n• Student moral mentoring and office/computer record keeping\n\n[ REFERENCES ]\n• [Name & Phone of Respected Teacher / Former Mohtamim]`
        },
        hi: {
          title: 'मदरसा शिक्षक / इमाम व ख़तीब के लिए मानक CV (बायोडाटा) प्रारूप',
          description: 'अपनी शैक्षणिक डिग्री, शिक्षण या इमामत अनुभव, कौशल और संदर्भों को व्यवस्थित रूप से प्रस्तुत करने का तैयार CV नमूना।',
          author: 'करियर गाइड — MadarisJob',
          metaInfo: 'CV / बायोडाटा प्रारूप',
          body: `================ व्यक्तिगत व शैक्षणिक विवरण (CV) ================\n• पूरा नाम: [मौलाना / हाफ़िज़ / क़ारी ...]\n• जन्मतिथि / आयु: [वर्ष]\n• स्थायी पता: [शहर, ज़िला, राज्य, देश]\n• संपर्क फ़ोन व व्हाट्सएप: [नंबर]\n\n【 शैक्षणिक योग्यताएँ 】\n1. हिफ़्ज़-ए-क़ुरआन (तजवीद सहित): [मदरसे का नाम व वर्ष]\n2. दौरा-ए-हदीस / फ़ज़ीलत: [दारुल उलूम का नाम व वर्ष]\n3. आधुनिक शिक्षा (यदि हो): [बी.ए. / एम.ए. / कंप्यूटर डिप्لوमा]\n\n【 शिक्षण / इमामत का अनुभव 】\n• [संस्था / मस्जिद का नाम] — [पद] ([अवधि, उदा. 2021 से 2025])\n• मुख्य सेवाएँ: [हिफ़्ज़-ए-क़ुरआन, दर्स-ए-निज़ामी पुस्तकें, जुमुआ ख़ुत्बा, मकतब शिक्षण]\n\n【 प्रमुख कौशल 】\n• अरबी, उर्दू और [अंग्रेज़ी/हिंदी] में पढ़ाने व लिखने की दक्षता\n• छात्रों का नैतिक प्रशिक्षण और कंप्यूटर/कार्यालय रिकॉर्ड प्रबंधन\n\n【 संदर्भ (References) 】\n• [सम्मानित उस्ताद / पूर्व मोहतमिम का नाम और फ़ोन नंबर]`
        }
      }
    },
    {
      id: 'edu-seed-guid-1',
      pageId: 'guidance',
      category: 'madrasa_admin',
      type: 'guidance',
      lang: 'ur',
      title: 'مدرسہ و مسجد کمیٹی کے لیے انتظامِ ادارہ اور ریکارڈ مینجمنٹ چیک لسٹ',
      titleAr: 'قائمة التنظيم الإداري وحفظ السجلات للمدارس والمساجد',
      titleEn: 'Madrasa & Mosque Administration and Record-Keeping Checklist',
      description: 'داخلہ رجسٹر، اساتذہ کی حاضری و تنخواہ، آمد و خرچ کا شفاف حساب، اوقاف/ٹرسٹ دستاویزات اور طلبہ کی حفاظت کے ضروری اصول۔',
      author: 'مجلسِ نظامتِ مدارس — MadarisJob',
      metaInfo: 'انتظامی رہنمائی',
      tags: ['انتظام مدرسہ', 'ریکارڈ', 'کمیٹی', 'حسابات'],
      body: `ہر منظم مدرسہ و مسجد کے لیے 6 لازمی انتظامی شعبے:
۱۔ طلبہ کا داخلہ و اخراج رجسٹر (مع سرپرست شناخت و فون نمبر)
۲۔ اساتذہ و عملے کے تقرر نامے (Appointment Letter) اور ماہانہ حاضری و تنخواہ رجسٹر
۳۔ آمد و خرچ (آمدنی و مصارف) کی یومیہ کیش بک اور سالانہ آڈٹ رپورٹ
۴۔ ٹرسٹ / سوسائٹی رجسٹریشن، وقف نامہ اور زمین کے کاغذات کی محفوظ فائلنگ
۵۔ دارالاقامہ (ہاسٹل) میں حفظانِ صحت، صاف پانی، بجلی اور ہنگامی طبی سہولت
۶۔ اساتذہ و طلبہ کے لیے واضح ضابطۂ اخلاق اور شکایات کے ازالے کا شفاف نظام`,
      published: true,
      created_at: '2026-12-07T08:00:00.000Z',
      translations: {
        ar: {
          title: 'قائمة التنظيم الإداري وحفظ السجلات للمدارس والمساجد',
          description: 'قواعد أساسية لسجل القبول وحضور المعلمين والرواتب والشفافية المالية ووثائق الوقف وسلامة الطلاب.',
          author: 'مجلس إدارة المدارس — MadarisJob',
          metaInfo: 'دليل إداري',
          body: `ستة أقسام إدارية أساسية لكل مدرسة ومسجد منظم:\n١. سجل قبول الطلاب وتخرجهم (مع بيانات ولي الأمر ورقم الهاتف)\n٢. خطابات تعيين المعلمين والموظفين وسجل الحضور والرواتب الشهري\n٣. دفتر الصندوق اليومي للإيرادات والمصروفات وتقرير المراجعة السنوي\n٤. الحفظ الآمن لوثائق الوقف وتسجيل الجمعية وسندات الأرض\n٥. النظافة والمياه النقية والكهرباء والإسعافات الأولية في السكن الداخلي\n٦. ميثاق سلوك واضح للمعلمين والطلاب ونظام شفاف لمعالجة الشكاوى`
        },
        en: {
          title: 'Madrasa & Mosque Administration and Record-Keeping Checklist',
          description: 'Essential governance checklist covering admission registers, staff attendance & payroll, financial audits, Waqf deeds & hostel care.',
          author: 'Madrasa Governance Council — MadarisJob',
          metaInfo: 'Administration Guide',
          body: `6 Essential Administrative Departments for Every Organized Madrasa & Mosque:\n1. Student admission & withdrawal register (with guardian ID and phone number)\n2. Appointment letters for teachers/staff plus monthly attendance & salary register\n3. Daily cashbook for income and expenses along with an annual audit report\n4. Secure filing of Trust/Society registration, Waqf deeds, and land documents\n5. Hygiene, clean drinking water, electricity, and emergency medical kit in the hostel\n6. Clear code of conduct for teachers and students with a transparent grievance system`
        },
        hi: {
          title: 'मदरसा व मस्जिद कमेटी के लिए प्रशासन व रिकॉर्ड प्रबंधन चेकलिस्ट',
          description: 'दाखिला रजिस्टर, शिक्षक उपस्थिति व वेतन, आय-व्यय का पारदर्शी हिसाब, वक़्फ़/ट्रस्ट दस्तावेज़ और छात्र सुरक्षा के ज़रूरी नियम।',
          author: 'मदरसा प्रशासन परिषद — MadarisJob',
          metaInfo: 'प्रशासनिक मार्गदर्शन',
          body: `प्रत्येक व्यवस्थित मदरसा व मस्जिद के लिए 6 अनिवार्य प्रशासनिक विभाग:\n1. छात्रों का प्रवेश व निकासी रजिस्टर (अभिभावक पहचान व फ़ोन नंबर सहित)\n2. शिक्षकों व कर्मचारियों के नियुक्ति पत्र तथा मासिक उपस्थिति व वेतन रजिस्टर\n3. आय-व्यय की दैनिक कैश बुक और वार्षिक ऑडिट रिपोर्ट\n4. ट्रस्ट/सोसाइटी पंजीकरण, वक़्फ़नामा और भूमि के काग़ज़ात की सुरक्षित फ़ाइलिंग\n5. छात्रावास (हॉस्टल) में स्वच्छता, शुद्ध पानी, बिजली और आपातकालीन चिकित्सा सुविधा\n6. शिक्षकों व छात्रों के लिए स्पष्ट आचार संहिता और शिकायत निवारण की पारदर्शी व्यवस्था`
        }
      }
    }
  ];

  /* --------------------------------------------------------------------------
   * Internal State & Helpers
   * ------------------------------------------------------------------------ */
  const eduState = {
    initialized: false,
    activePageId: 'library',
    config: { pages: DEFAULT_PAGES.slice(), categories: DEFAULT_CATEGORIES.slice() },
    items: [],
    filters: { query: '', category: 'all', type: 'all', lang: 'all' },
    adminFilters: { query: '', pageId: 'all', status: 'all' },
    editingItemId: null,
    pendingFilePayload: null, // { encoding, b64, dataUrl, fileName, fileType, fileSize, originalSize, storedSize }
    pendingThumbUrl: '',
    uploadingFile: false,
    memoryFileCache: new Map(),
    activePreviewBlobUrls: []
  };

  function getSupa() {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.getSupabaseConfig === 'function') {
      return window.MadarisEduBridge.getSupabaseConfig();
    }
    return { url: '', key: '' };
  }

  function getLang() {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.getLang === 'function') {
      return window.MadarisEduBridge.getLang();
    }
    return document.documentElement.lang || 'ur';
  }

  function isAdmin() {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.isAdmin === 'function') {
      return window.MadarisEduBridge.isAdmin();
    }
    return false;
  }

  function tEdu(key, vars) {
    if (typeof window.PORTAL_T === 'function') return window.PORTAL_T(key, vars);
    return key;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function detectTextLangSafe(text) {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.detectTextLang === 'function') {
      return window.MadarisEduBridge.detectTextLang(text);
    }
    const s = String(text || '').trim();
    if (!s) return null;
    if (/[\u0900-\u097F]/.test(s)) return 'hi';
    if (/[\u0600-\u06FF]/.test(s)) return /[ٹڈڑںےہھگچپژ]/.test(s) ? 'ur' : 'ar';
    if (/[A-Za-z]/.test(s)) return 'en';
    return null;
  }

  function autoTranslateSync(rawText, lang = getLang()) {
    if (typeof rawText !== 'string' || !rawText.trim()) return rawText || '';
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.translateTextSync === 'function') {
      return window.MadarisEduBridge.translateTextSync(rawText, lang);
    }
    return rawText;
  }

  function needsDynamicTranslation(rawText, targetLang = getLang()) {
    const s = String(rawText || '').trim();
    if (!s) return false;
    const srcLang = detectTextLangSafe(s);
    if (!srcLang || srcLang === targetLang) return false;
    const translated = autoTranslateSync(s, targetLang);
    return translated === rawText || translated === s;
  }

  function pickLoc(objOrText, lang = getLang()) {
    if (!objOrText) return '';
    if (typeof objOrText === 'string') return autoTranslateSync(objOrText, lang);
    const explicit = objOrText[lang];
    if (explicit) {
      const det = detectTextLangSafe(explicit);
      if (!det || det === lang) return explicit;
      return autoTranslateSync(explicit, lang);
    }
    const fallback = objOrText.ur || objOrText.ar || objOrText.en || objOrText.hi || '';
    return autoTranslateSync(fallback, lang);
  }

  function pickItemTitle(item, lang = getLang()) {
    if (!item) return '';
    if (item.translations && item.translations[lang] && item.translations[lang].title) {
      return item.translations[lang].title;
    }
    if (lang === 'ar' && item.titleAr) return item.titleAr;
    if (lang === 'en' && item.titleEn) return item.titleEn;
    const primary = item.title || item.titleAr || item.titleEn || '';
    return autoTranslateSync(primary, lang);
  }

  function pickItemDesc(item, lang = getLang()) {
    if (!item) return '';
    if (item.translations && item.translations[lang] && item.translations[lang].description) {
      return item.translations[lang].description;
    }
    if (lang === 'ar' && item.descriptionAr) return item.descriptionAr;
    if (lang === 'en' && item.descriptionEn) return item.descriptionEn;
    const primary = item.description || item.descriptionAr || item.descriptionEn || '';
    return autoTranslateSync(primary, lang);
  }

  function pickItemBody(item, lang = getLang()) {
    if (!item) return '';
    if (item.translations && item.translations[lang] && item.translations[lang].body) {
      return item.translations[lang].body;
    }
    if (lang === 'ar' && item.bodyAr) return item.bodyAr;
    if (lang === 'en' && item.bodyEn) return item.bodyEn;
    const primary = item.body || item.bodyAr || item.bodyEn || '';
    return autoTranslateSync(primary, lang);
  }

  function pickItemAuthor(item, lang = getLang()) {
    if (!item || !item.author) return '';
    if (item.translations && item.translations[lang] && item.translations[lang].author) {
      return item.translations[lang].author;
    }
    return autoTranslateSync(item.author, lang);
  }

  function pickItemMeta(item, lang = getLang()) {
    if (!item || !item.metaInfo) return '';
    if (item.translations && item.translations[lang] && item.translations[lang].metaInfo) {
      return item.translations[lang].metaInfo;
    }
    return autoTranslateSync(item.metaInfo, lang);
  }

  async function translateEduTextAsync(rawText, targetLang = getLang()) {
    if (!rawText || typeof rawText !== 'string') return rawText || '';
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.translateLongText === 'function') {
      return window.MadarisEduBridge.translateLongText(rawText, targetLang);
    }
    return rawText;
  }

  function mergeBuiltInStarterTranslations(items) {
    const starterMap = new Map(STARTER_ITEMS.map((s) => [s.id, s]));
    return (items || []).map((item) => {
      if (!item || !item.id) return item;
      const starter = starterMap.get(item.id);
      if (!starter || !starter.translations) return item;
      const existingTx = item.translations && typeof item.translations === 'object' ? item.translations : {};
      return {
        ...item,
        translations: { ...starter.translations, ...existingTx }
      };
    });
  }

  function setItemCachedTranslation(item, lang, field, val) {
    if (!item || !lang || !field || !val) return;
    if (!item.translations || typeof item.translations !== 'object') item.translations = {};
    if (!item.translations[lang] || typeof item.translations[lang] !== 'object') item.translations[lang] = {};
    item.translations[lang][field] = val;
  }

  async function pretranslateAdminItem(itemId) {
    const item = eduState.items.find((i) => i.id === itemId);
    if (!item || !window.MadarisEduBridge || typeof window.MadarisEduBridge.translateLongText !== 'function') return;
    const langs = ['ur', 'ar', 'en', 'hi'];
    let updated = false;
    await Promise.all(langs.map(async (lang) => {
      const fields = [
        ['title', (lang === 'ar' && item.titleAr) || (lang === 'en' && item.titleEn) || item.title],
        ['description', (lang === 'ar' && item.descriptionAr) || (lang === 'en' && item.descriptionEn) || item.description],
        ['author', item.author],
        ['metaInfo', item.metaInfo],
        ['body', item.body]
      ];
      await Promise.all(fields.map(async ([f, src]) => {
        if (!src || !String(src).trim()) return;
        const det = detectTextLangSafe(src);
        if (!det || det === lang) {
          setItemCachedTranslation(item, lang, f, src);
          return;
        }
        const out = await translateEduTextAsync(src, lang);
        if (out && out !== src) {
          setItemCachedTranslation(item, lang, f, out);
          updated = true;
        }
      }));
    }));
    if (updated) {
      await persistEduItems();
    }
  }

  let activeEduTranslatePromise = null;
  async function translateVisibleEduContent(targetLang = getLang()) {
    if (!['ur', 'ar', 'en', 'hi'].includes(targetLang)) return;
    if (!window.MadarisEduBridge || typeof window.MadarisEduBridge.translateLongText !== 'function') return;

    const tasks = [];
    const seenKeys = new Set();

    const addTextTask = (rawText, onApply = null) => {
      if (typeof rawText !== 'string') return;
      const s = rawText.trim();
      if (!s || s.length < 2) return;
      const det = detectTextLangSafe(s);
      if (!det || det === targetLang) return;
      const dedupeKey = `${targetLang}::${s.slice(0, 80)}::${s.length}`;
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);
      tasks.push({ rawText, onApply });
    };

    eduState.config.pages.forEach((pg) => {
      const rawTitle = (pg.title && (pg.title[targetLang] || pg.title.ur || pg.title.ar || pg.title.en)) || '';
      const rawDesc = (pg.desc && (pg.desc[targetLang] || pg.desc.ur || pg.desc.ar || pg.desc.en)) || '';
      if (rawTitle && needsDynamicTranslation(rawTitle, targetLang)) addTextTask(rawTitle);
      if (rawDesc && needsDynamicTranslation(rawDesc, targetLang)) addTextTask(rawDesc);
    });
    eduState.config.categories.forEach((cat) => {
      const rawLbl = (cat.label && (cat.label[targetLang] || cat.label.ur || cat.label.ar || cat.label.en)) || '';
      if (rawLbl && needsDynamicTranslation(rawLbl, targetLang)) addTextTask(rawLbl);
    });

    const pubItems = eduState.items.filter((i) => i.published !== false);
    const activeFirst = pubItems.filter((i) => i.pageId === eduState.activePageId);
    const listToTranslate = activeFirst.length ? activeFirst : pubItems.slice(0, 12);

    listToTranslate.forEach((item) => {
      const cached = item.translations && item.translations[targetLang];
      if (!cached || !cached.title) {
        const srcTitle = (targetLang === 'ar' && item.titleAr) || (targetLang === 'en' && item.titleEn) || item.title;
        if (srcTitle) addTextTask(srcTitle, (out) => setItemCachedTranslation(item, targetLang, 'title', out));
      }
      if (!cached || !cached.description) {
        const srcDesc = (targetLang === 'ar' && item.descriptionAr) || (targetLang === 'en' && item.descriptionEn) || item.description;
        if (srcDesc) addTextTask(srcDesc, (out) => setItemCachedTranslation(item, targetLang, 'description', out));
      }
      if ((!cached || !cached.author) && item.author) {
        addTextTask(item.author, (out) => setItemCachedTranslation(item, targetLang, 'author', out));
      }
      if ((!cached || !cached.metaInfo) && item.metaInfo) {
        addTextTask(item.metaInfo, (out) => setItemCachedTranslation(item, targetLang, 'metaInfo', out));
      }
      // Pre-translate article bodies in background so clicking "Read" opens translated text instantly!
      if ((!cached || !cached.body) && item.body) {
        addTextTask(item.body, (out) => setItemCachedTranslation(item, targetLang, 'body', out));
      }
    });

    if (!tasks.length) return;

    let ptr = 0;
    let updatedAny = false;
    const workers = Math.min(4, tasks.length);
    const run = async () => {
      while (ptr < tasks.length) {
        if (getLang() !== targetLang) return;
        const job = tasks[ptr++];
        const out = await translateEduTextAsync(job.rawText, targetLang);
        if (out && out !== job.rawText) {
          if (job.onApply) job.onApply(out);
          updatedAny = true;
        }
      }
    };
    activeEduTranslatePromise = Promise.all(Array.from({ length: workers }, () => run()));
    await activeEduTranslatePromise;

    if (updatedAny) {
      writeJsonCache(LOCAL_CACHE_ITEMS, { seeded: true, items: eduState.items });
      if (getLang() === targetLang) {
        renderEduNavPills();
        renderEduPublicView();
      }
    }
  }

  function sanitizeHttpOrDataUrl(raw, allowData = true) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (allowData && /^data:(?:application\/pdf|image\/(?:webp|jpeg|jpg|png|gif)|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+|text\/plain|application\/msword|application\/vnd\.[a-z0-9.-]+);base64,[A-Za-z0-9+/=]+$/i.test(val)) {
      return val;
    }
    try {
      const parsed = new URL(val);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch (err) {}
    return '';
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (!n) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function toast(msg, tone) {
    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.showToast === 'function') {
      window.MadarisEduBridge.showToast(msg, tone);
    }
  }

  function formatDisplayDate(iso) {
    try {
      const d = new Date(iso || Date.now());
      const lang = getLang();
      const loc = lang === 'ar' ? 'ar-SA' : lang === 'en' ? 'en-US' : lang === 'hi' ? 'hi-IN' : 'ur-PK';
      return d.toLocaleDateString(loc, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (err) {
      return '';
    }
  }

  /* --------------------------------------------------------------------------
   * Local Cache + Supabase Collection Sync + Optional Storage Bucket Upload
   * ------------------------------------------------------------------------ */
  function readJsonCache(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed || fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJsonCache(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (err) {}
  }

  async function supaGetCollection(key) {
    const { url, key: apiKey } = getSupa();
    if (!url || !apiKey) return null;
    try {
      const res = await fetch(`${url}/rest/v1/site_collections?key=eq.${encodeURIComponent(key)}&select=data`, {
        headers: { apikey: apiKey, Authorization: `Bearer ${apiKey}`, 'Cache-Control': 'no-cache, no-store' },
        cache: 'no-store'
      });
      if (!res.ok) return null;
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0] && rows[0].data !== undefined) {
        return rows[0].data;
      }
    } catch (err) {}
    return null;
  }

  async function supaSaveCollection(key, data) {
    const { url, key: apiKey } = getSupa();
    if (!url || !apiKey) return false;
    try {
      const res = await fetch(`${url}/rest/v1/site_collections`, {
        method: 'POST',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          key,
          data,
          updated_at: new Date().toISOString()
        })
      });
      return res.ok;
    } catch (err) {
      return false;
    }
  }

  const CHUNK_CHAR_SIZE = 550000;
  const MAX_DB_FILE_BYTES = 25 * 1024 * 1024;
  const EDU_CHUNK_PREFIX = '_p';

  function uint8ArrayToBase64(bytes) {
    const chunkSize = 0x8000;
    let bin = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(bin);
  }

  function base64ToUint8Array(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  async function gzipCompressBytes(rawBytes) {
    if (typeof CompressionStream !== 'function' || typeof Response !== 'function') return null;
    try {
      const stream = new Blob([rawBytes]).stream().pipeThrough(new CompressionStream('gzip'));
      const buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    } catch (err) {
      return null;
    }
  }

  async function gzipDecompressBytes(gzBytes) {
    if (typeof DecompressionStream !== 'function' || typeof Response !== 'function') return gzBytes;
    const stream = new Blob([gzBytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function tryUploadToSupabaseStorage(itemId, fileOrBlob, overrideName = '', overrideType = '') {
    const { url, key: apiKey } = getSupa();
    if (!url || !apiKey || !fileOrBlob) return '';
    try {
      const rawName = overrideName || fileOrBlob.name || 'file';
      const safeName = String(rawName).replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${itemId}/${Date.now()}_${safeName}`;
      const res = await fetch(`${url}/storage/v1/object/${STORAGE_BUCKET}/${path}`, {
        method: 'POST',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': overrideType || fileOrBlob.type || 'application/octet-stream',
          'x-upsert': 'true'
        },
        body: fileOrBlob
      });
      if (res.ok) {
        return `${url}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
      }
    } catch (err) {}
    return '';
  }

  async function compressImageSmart(file, { maxDim = 1800, targetBytes = 900 * 1024, qualities = [0.92, 0.86, 0.80, 0.74] } = {}) {
    return new Promise((resolve, reject) => {
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const runEncode = (dim, q) => new Promise((resEncode) => {
            const scale = Math.min(1, dim / Math.max(img.naturalWidth || dim, img.naturalHeight || dim));
            const w = Math.max(1, Math.round((img.naturalWidth || dim) * scale));
            const h = Math.max(1, Math.round((img.naturalHeight || dim) * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, w, h);
            canvas.toBlob((webpBlob) => {
              if (webpBlob && webpBlob.size > 0) {
                resEncode({ blob: webpBlob, type: webpBlob.type || 'image/webp', ext: 'webp' });
              } else {
                canvas.toBlob((jpgBlob) => {
                  resEncode(jpgBlob ? { blob: jpgBlob, type: 'image/jpeg', ext: 'jpg' } : null);
                }, 'image/jpeg', q);
              }
            }, 'image/webp', q);
          });

          (async () => {
            let best = null;
            for (const q of qualities) {
              const candidate = await runEncode(maxDim, q);
              if (!candidate) continue;
              best = candidate;
              if (candidate.blob.size <= targetBytes) break;
            }
            if (!best && maxDim > 960) {
              best = await runEncode(960, 0.74);
            }
            if (!best) {
              reject(new Error('image_encode_error'));
              return;
            }
            // Keep original if the compressed file ended up larger than original
            if (file.size > 0 && best.blob.size >= file.size && file.size <= targetBytes) {
              const rawBytes = new Uint8Array(await file.arrayBuffer());
              resolve({
                bytes: rawBytes,
                blob: file,
                mimeType: file.type || 'image/webp',
                fileName: file.name || 'image.webp',
                originalSize: file.size,
                storedSize: rawBytes.length
              });
              return;
            }
            const outBytes = new Uint8Array(await best.blob.arrayBuffer());
            const baseName = String(file.name || 'image').replace(/\.[^.]+$/, '');
            resolve({
              bytes: outBytes,
              blob: best.blob,
              mimeType: best.type,
              fileName: `${baseName}.${best.ext}`,
              originalSize: file.size || outBytes.length,
              storedSize: outBytes.length
            });
          })().catch(reject);
        } catch (err) {
          reject(err);
        } finally {
          URL.revokeObjectURL(objUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        reject(new Error('image_load_error'));
      };
      img.src = objUrl;
    });
  }

  async function compressImageForEdu(file) {
    const out = await compressImageSmart(file, { maxDim: 720, targetBytes: 180 * 1024, qualities: [0.86, 0.80, 0.72] });
    return `data:${out.mimeType};base64,${uint8ArrayToBase64(out.bytes)}`;
  }

  async function prepareSmartCompressedFile(file) {
    if (!file) throw new Error('no_file');
    const isImage = /^image\//i.test(file.type || '') || /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || '');
    if (isImage) {
      const imgRes = await compressImageSmart(file, { maxDim: 1800, targetBytes: 950 * 1024, qualities: [0.92, 0.86, 0.80, 0.74] });
      const b64 = uint8ArrayToBase64(imgRes.bytes);
      return {
        encoding: 'raw',
        b64,
        blob: imgRes.blob,
        dataUrl: `data:${imgRes.mimeType};base64,${b64}`,
        fileName: imgRes.fileName.slice(0, 120),
        fileType: imgRes.mimeType,
        originalSize: imgRes.originalSize,
        storedSize: imgRes.storedSize,
        fileSize: imgRes.storedSize
      };
    }

    const rawBytes = new Uint8Array(await file.arrayBuffer());
    let chosenBytes = rawBytes;
    let encoding = 'raw';
    const gzBytes = await gzipCompressBytes(rawBytes);
    if (gzBytes && gzBytes.length > 0 && gzBytes.length < rawBytes.length * 0.98) {
      chosenBytes = gzBytes;
      encoding = 'gzip';
    }
    const b64 = uint8ArrayToBase64(chosenBytes);
    const mimeType = file.type || 'application/octet-stream';
    const dataUrl = (encoding === 'raw' && chosenBytes.length <= 1.2 * 1024 * 1024)
      ? `data:${mimeType};base64,${b64}`
      : '';
    return {
      encoding,
      b64,
      blob: file,
      dataUrl,
      fileName: String(file.name || 'resource').slice(0, 120),
      fileType: mimeType,
      originalSize: rawBytes.length,
      storedSize: chosenBytes.length,
      fileSize: rawBytes.length
    };
  }

  function decodeFileRecordToObjectUrl(rawRecord) {
    if (!rawRecord) return null;
    return (async () => {
      let bytes = null;
      let fileType = rawRecord.fileType || 'application/octet-stream';
      const fileName = rawRecord.fileName || 'resource';

      if (rawRecord.b64) {
        bytes = base64ToUint8Array(rawRecord.b64);
      } else if (rawRecord.dataUrl) {
        const commaIdx = String(rawRecord.dataUrl).indexOf(',');
        if (commaIdx > -1) {
          bytes = base64ToUint8Array(String(rawRecord.dataUrl).slice(commaIdx + 1));
        }
      }
      if (!bytes) return null;
      if (rawRecord.encoding === 'gzip') {
        bytes = await gzipDecompressBytes(bytes);
      }
      const blob = new Blob([bytes], { type: fileType });
      const blobUrl = URL.createObjectURL(blob);
      const smallDataUrl = bytes.length <= 900 * 1024 ? `data:${fileType};base64,${uint8ArrayToBase64(bytes)}` : '';
      return {
        blobUrl,
        dataUrl: smallDataUrl,
        fileName,
        fileType,
        fileSize: bytes.length,
        originalSize: rawRecord.originalSize || bytes.length,
        storedSize: rawRecord.storedSize || bytes.length,
        encoding: rawRecord.encoding || 'raw'
      };
    })();
  }

  async function loadEduFilePayload(itemId) {
    if (!itemId) return null;
    if (eduState.memoryFileCache.has(itemId)) {
      return decodeFileRecordToObjectUrl(eduState.memoryFileCache.get(itemId));
    }
    const cacheMap = readJsonCache(LOCAL_CACHE_FILES, {});
    if (cacheMap[itemId] && (cacheMap[itemId].dataUrl || cacheMap[itemId].b64)) {
      eduState.memoryFileCache.set(itemId, cacheMap[itemId]);
      return decodeFileRecordToObjectUrl(cacheMap[itemId]);
    }
    const manifest = await supaGetCollection(EDU_FILE_PREFIX + itemId);
    if (!manifest || manifest.deleted) return null;

    let assembled = manifest;
    if (manifest.chunked && Number(manifest.chunkCount) > 0) {
      const parts = [];
      const total = Number(manifest.chunkCount);
      for (let i = 0; i < total; i += 3) {
        const batch = [];
        for (let j = i; j < Math.min(total, i + 3); j++) {
          batch.push(supaGetCollection(`${EDU_FILE_PREFIX}${itemId}${EDU_CHUNK_PREFIX}${j}`));
        }
        const resBatch = await Promise.all(batch);
        for (const p of resBatch) {
          if (!p || typeof p.d !== 'string') return null;
          parts.push(p.d);
        }
      }
      assembled = {
        ...manifest,
        b64: parts.join('')
      };
    }

    if (!assembled.b64 && !assembled.dataUrl) return null;
    eduState.memoryFileCache.set(itemId, assembled);
    if (!manifest.chunked && (assembled.storedSize || 0) <= 350 * 1024) {
      cacheMap[itemId] = assembled;
      try {
        const entries = Object.entries(cacheMap).slice(-8);
        writeJsonCache(LOCAL_CACHE_FILES, Object.fromEntries(entries));
      } catch (err) {}
    }
    return decodeFileRecordToObjectUrl(assembled);
  }

  async function saveEduFilePayload(itemId, payload, onProgress = null) {
    if (!itemId) return false;
    const cacheMap = readJsonCache(LOCAL_CACHE_FILES, {});
    if (!payload || (!payload.b64 && !payload.dataUrl)) {
      eduState.memoryFileCache.delete(itemId);
      delete cacheMap[itemId];
      writeJsonCache(LOCAL_CACHE_FILES, cacheMap);
      const existingManifest = await supaGetCollection(EDU_FILE_PREFIX + itemId);
      if (existingManifest && existingManifest.chunked && Number(existingManifest.chunkCount) > 0) {
        for (let i = 0; i < Number(existingManifest.chunkCount); i++) {
          await supaSaveCollection(`${EDU_FILE_PREFIX}${itemId}${EDU_CHUNK_PREFIX}${i}`, { deleted: true });
        }
      }
      await supaSaveCollection(EDU_FILE_PREFIX + itemId, { dataUrl: '', b64: '', deleted: true });
      return true;
    }

    const b64Str = payload.b64 || (payload.dataUrl ? String(payload.dataUrl).split(',')[1] || '' : '');
    const record = {
      encoding: payload.encoding || 'raw',
      fileName: payload.fileName,
      fileType: payload.fileType,
      originalSize: payload.originalSize || payload.fileSize || 0,
      storedSize: payload.storedSize || payload.fileSize || 0
    };

    eduState.memoryFileCache.set(itemId, { ...record, b64: b64Str, dataUrl: payload.dataUrl || '' });

    if (b64Str.length <= CHUNK_CHAR_SIZE) {
      const single = { ...record, chunked: false, b64: b64Str, dataUrl: payload.dataUrl || '' };
      if ((record.storedSize || 0) <= 350 * 1024) {
        cacheMap[itemId] = single;
        try {
          const entries = Object.entries(cacheMap).slice(-8);
          writeJsonCache(LOCAL_CACHE_FILES, Object.fromEntries(entries));
        } catch (err) {}
      }
      if (onProgress) onProgress(1, 1);
      return supaSaveCollection(EDU_FILE_PREFIX + itemId, single);
    }

    // Chunked multi-part upload so larger PDFs/Audio/Videos upload smoothly without DB row limit failures
    delete cacheMap[itemId];
    writeJsonCache(LOCAL_CACHE_FILES, cacheMap);
    const totalChunks = Math.ceil(b64Str.length / CHUNK_CHAR_SIZE);
    for (let i = 0; i < totalChunks; i += 2) {
      const batch = [];
      for (let j = i; j < Math.min(totalChunks, i + 2); j++) {
        const slice = b64Str.slice(j * CHUNK_CHAR_SIZE, (j + 1) * CHUNK_CHAR_SIZE);
        batch.push(supaSaveCollection(`${EDU_FILE_PREFIX}${itemId}${EDU_CHUNK_PREFIX}${j}`, { d: slice }));
      }
      const results = await Promise.all(batch);
      if (results.some((ok) => !ok)) return false;
      if (onProgress) onProgress(Math.min(totalChunks, i + 2), totalChunks);
    }

    return supaSaveCollection(EDU_FILE_PREFIX + itemId, {
      ...record,
      chunked: true,
      chunkCount: totalChunks
    });
  }

  function normalizeConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const pagesMap = new Map();
    DEFAULT_PAGES.forEach((p) => pagesMap.set(p.id, structuredClone(p)));
    if (Array.isArray(src.pages)) {
      src.pages.forEach((p) => {
        if (!p || !p.id) return;
        const base = pagesMap.get(p.id) || { icon: '📘', core: false, published: true, order: 99, title: {}, desc: {} };
        pagesMap.set(p.id, {
          ...base,
          ...p,
          core: base.core || Boolean(p.core),
          title: { ...(base.title || {}), ...(p.title || {}) },
          desc: { ...(base.desc || {}), ...(p.desc || {}) }
        });
      });
    }
    const deletedPageIds = new Set(Array.isArray(src.deletedPageIds) ? src.deletedPageIds : []);
    const pages = Array.from(pagesMap.values())
      .filter((p) => !deletedPageIds.has(p.id))
      .sort((a, b) => (a.order || 99) - (b.order || 99));

    const catsMap = new Map();
    DEFAULT_CATEGORIES.forEach((c) => catsMap.set(c.id, structuredClone(c)));
    if (Array.isArray(src.categories)) {
      src.categories.forEach((c) => {
        if (!c || !c.id) return;
        catsMap.set(c.id, {
          ...(catsMap.get(c.id) || {}),
          ...c,
          label: { ...((catsMap.get(c.id) || {}).label || {}), ...(c.label || {}) }
        });
      });
    }
    const deletedCatIds = new Set(Array.isArray(src.deletedCategoryIds) ? src.deletedCategoryIds : []);
    const categories = Array.from(catsMap.values()).filter((c) => !deletedCatIds.has(c.id));

    return {
      pages,
      categories,
      deletedPageIds: Array.from(deletedPageIds),
      deletedCategoryIds: Array.from(deletedCatIds)
    };
  }

  function normalizeItemsList(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (Array.isArray(raw.items)) return raw.items;
    if (Array.isArray(raw)) return raw;
    return null;
  }

  async function syncEduFromCloud() {
    const [cloudCfg, cloudItemsRaw] = await Promise.all([
      supaGetCollection(EDU_CONFIG_KEY),
      supaGetCollection(EDU_ITEMS_KEY)
    ]);

    if (cloudCfg) {
      eduState.config = normalizeConfig(cloudCfg);
      writeJsonCache(LOCAL_CACHE_CONFIG, eduState.config);
    }

    const cloudItems = normalizeItemsList(cloudItemsRaw);
    if (cloudItems !== null) {
      eduState.items = mergeBuiltInStarterTranslations(cloudItems);
      writeJsonCache(LOCAL_CACHE_ITEMS, { seeded: true, items: eduState.items });
    } else {
      const localItemsObj = readJsonCache(LOCAL_CACHE_ITEMS, null);
      if (localItemsObj && Array.isArray(localItemsObj.items)) {
        eduState.items = mergeBuiltInStarterTranslations(localItemsObj.items);
      } else {
        eduState.items = STARTER_ITEMS.slice();
        writeJsonCache(LOCAL_CACHE_ITEMS, { seeded: true, items: eduState.items });
        // Seed initial authentic library items to Supabase once so Admin can edit/delete them everywhere.
        supaSaveCollection(EDU_ITEMS_KEY, { seeded: true, items: eduState.items });
      }
    }

    if (!cloudCfg && !readJsonCache(LOCAL_CACHE_CONFIG, null)) {
      writeJsonCache(LOCAL_CACHE_CONFIG, eduState.config);
      supaSaveCollection(EDU_CONFIG_KEY, eduState.config);
    }

    renderEduNavPills();
    renderEduPublicView();
    translateVisibleEduContent(getLang());
    if (isAdmin()) {
      renderEduAdminSidebarPages();
      renderEduAdminPane();
    }
  }

  async function persistEduConfig() {
    writeJsonCache(LOCAL_CACHE_CONFIG, eduState.config);
    await supaSaveCollection(EDU_CONFIG_KEY, eduState.config);
  }

  async function persistEduItems() {
    writeJsonCache(LOCAL_CACHE_ITEMS, { seeded: true, items: eduState.items });
    await supaSaveCollection(EDU_ITEMS_KEY, { seeded: true, items: eduState.items });
  }

  /* --------------------------------------------------------------------------
   * Navigation & Public Visitor Section Rendering
   * ------------------------------------------------------------------------ */
  function getPublishedPages() {
    return eduState.config.pages.filter((p) => p.published !== false);
  }

  function getPageById(pageId) {
    return eduState.config.pages.find((p) => p.id === pageId) || eduState.config.pages[0];
  }

  function getCategoryLabel(catId) {
    const found = eduState.config.categories.find((c) => c.id === catId);
    return found ? pickLoc(found.label) : (catId || '');
  }

  function getTypeMeta(typeKey) {
    return CONTENT_TYPES[typeKey] || CONTENT_TYPES.article;
  }

  function isEduTabActive() {
    const panel = document.getElementById('panel-education');
    return Boolean(panel && !panel.hidden);
  }

  function openEduPage(pageId) {
    const pubPages = getPublishedPages();
    const target = pubPages.find((p) => p.id === pageId) || pubPages[0];
    if (!target) return;
    eduState.activePageId = target.id;
    eduState.filters = { query: '', category: 'all', type: 'all', lang: 'all' };

    const qInput = document.getElementById('edu-search-input');
    const cSel = document.getElementById('edu-category-filter');
    const tSel = document.getElementById('edu-type-filter');
    const lSel = document.getElementById('edu-lang-filter');
    if (qInput) qInput.value = '';
    if (cSel) cSel.value = 'all';
    if (tSel) tSel.value = 'all';
    if (lSel) lSel.value = 'all';

    if (window.MadarisEduBridge && typeof window.MadarisEduBridge.activateEducationPanel === 'function') {
      window.MadarisEduBridge.activateEducationPanel();
    }
    const panel = document.getElementById('panel-education');
    if (panel) panel.hidden = false;
    const geoBar = document.getElementById('geo-corridor-bar');
    if (geoBar) geoBar.hidden = true;

    renderEduNavPills();
    renderEduPublicView();
    translateVisibleEduContent(getLang());
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', '#edu-' + encodeURIComponent(target.id));
      }
    } catch (err) {}
    if (panel) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderEduNavPills() {
    const navBar = document.getElementById('edu-nav-bar');
    const container = document.getElementById('edu-page-tabs');
    if (!container) return;
    const active = isEduTabActive();
    const pubPages = getPublishedPages();
    if (navBar) navBar.hidden = pubPages.length === 0;
    if (pubPages.length && !pubPages.some((p) => p.id === eduState.activePageId)) {
      eduState.activePageId = pubPages[0].id;
    }
    if (!pubPages.length && active && window.MadarisEduBridge && typeof window.MadarisEduBridge.switchToJobs === 'function') {
      window.MadarisEduBridge.switchToJobs();
    }
    const countByPage = {};
    eduState.items.filter((i) => i.published !== false).forEach((i) => {
      countByPage[i.pageId] = (countByPage[i.pageId] || 0) + 1;
    });

    container.innerHTML = pubPages.map((pg) => {
      const isSelected = active && eduState.activePageId === pg.id;
      const cnt = countByPage[pg.id] || 0;
      return `
        <button
          type="button"
          role="tab"
          data-edu-page="${esc(pg.id)}"
          aria-selected="${isSelected}"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition min-h-[38px] ${
            isSelected
              ? 'bg-emerald-800 text-white shadow-sm ring-1 ring-amber-400'
              : 'bg-white text-emerald-950 border border-emerald-200/90 hover:bg-emerald-100/70 hover:border-emerald-400'
          }"
        >
          <span aria-hidden="true">${esc(pg.icon || '📘')}</span>
          <span>${esc(pickLoc(pg.title))}</span>
          <span class="font-latin-num px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
            isSelected ? 'bg-amber-400 text-slate-950' : 'bg-emerald-100 text-emerald-900'
          }">${cnt}</span>
        </button>
      `;
    }).join('');

    const backBtn = document.getElementById('edu-back-to-jobs-btn');
    if (backBtn) backBtn.hidden = !active;
  }

  function renderEduPublicView() {
    const panel = document.getElementById('panel-education');
    if (!panel) return;
    const page = getPageById(eduState.activePageId);
    if (!page) return;

    const heroIcon = document.getElementById('edu-hero-icon');
    const heroTitle = document.getElementById('edu-hero-title');
    const heroDesc = document.getElementById('edu-hero-desc');
    const heroCount = document.getElementById('edu-hero-count');
    if (heroIcon) heroIcon.textContent = page.icon || '📖';
    if (heroTitle) heroTitle.textContent = pickLoc(page.title);
    if (heroDesc) heroDesc.textContent = pickLoc(page.desc);

    const catSel = document.getElementById('edu-category-filter');
    if (catSel) {
      const prev = eduState.filters.category;
      const opts = eduState.config.categories.map((c) =>
        `<option value="${esc(c.id)}">${esc(pickLoc(c.label))}</option>`
      ).join('');
      catSel.innerHTML = `<option value="all">${esc(tEdu('edu.allCategories'))}</option>${opts}`;
      catSel.value = prev;
    }

    const typeSel = document.getElementById('edu-type-filter');
    if (typeSel) {
      const prev = eduState.filters.type;
      const opts = Object.entries(CONTENT_TYPES).map(([k, v]) =>
        `<option value="${esc(k)}">${esc(v.icon + ' ' + pickLoc(v.label))}</option>`
      ).join('');
      typeSel.innerHTML = `<option value="all">${esc(tEdu('edu.allTypes'))}</option>${opts}`;
      typeSel.value = prev;
    }

    const pageItems = eduState.items
      .filter((it) => it && it.published !== false && it.pageId === page.id)
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

    if (heroCount) heroCount.textContent = `${pageItems.length}`;

    const q = eduState.filters.query.trim().toLowerCase();
    const fCat = eduState.filters.category;
    const fType = eduState.filters.type;
    const fLang = eduState.filters.lang;

    const filtered = pageItems.filter((item) => {
      if (fCat !== 'all' && item.category !== fCat) return false;
      if (fType !== 'all' && item.type !== fType) return false;
      if (fLang !== 'all' && item.lang !== 'all' && item.lang !== fLang) return false;
      if (q) {
        const hay = [
          item.title, item.titleAr, item.titleEn,
          item.description, item.descriptionAr, item.descriptionEn,
          item.author, item.body, item.metaInfo,
          pickItemTitle(item), pickItemDesc(item), pickItemAuthor(item), pickItemBody(item),
          getCategoryLabel(item.category),
          (item.tags || []).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const resetBtn = document.getElementById('edu-reset-filters-btn');
    const hasFilter = Boolean(q || fCat !== 'all' || fType !== 'all' || fLang !== 'all');
    if (resetBtn) resetBtn.classList.toggle('hidden', !hasFilter);

    const metaEl = document.getElementById('edu-results-meta');
    if (metaEl) {
      metaEl.textContent = tEdu('edu.resultsMeta', { filtered: filtered.length, total: pageItems.length });
    }

    const grid = document.getElementById('edu-cards-grid');
    if (!grid) return;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="col-span-full bg-white rounded-2xl border border-dashed border-emerald-300 p-8 sm:p-12 text-center space-y-3">
          <div class="text-4xl" aria-hidden="true">${esc(page.icon || '📖')}</div>
          <h3 class="font-nastaliq-title text-xl font-bold text-emerald-950">${esc(tEdu('edu.emptyTitle'))}</h3>
          <p class="font-urdu-body text-slate-600 max-w-md mx-auto">${esc(tEdu('edu.emptySubtitle'))}</p>
          ${hasFilter ? `<button type="button" data-edu-clear-filters class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm min-h-[44px]">${esc(tEdu('edu.clearFiltersBtn'))}</button>` : ''}
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map((item) => renderEduPublicCardHtml(item)).join('');
  }

  function renderEduPublicCardHtml(item) {
    const tMeta = getTypeMeta(item.type);
    const title = pickItemTitle(item);
    const desc = pickItemDesc(item);
    const catLabel = getCategoryLabel(item.category);
    const thumb = sanitizeHttpOrDataUrl(item.thumbUrl, true);
    const extUrl = sanitizeHttpOrDataUrl(item.externalUrl, false);
    const hasDownload = Boolean(item.hasFile || extUrl);
    const langTag = item.lang === 'ar' ? 'العربية' : item.lang === 'en' ? 'English' : item.lang === 'all' ? 'اردو / عربی / EN' : 'اردو';
    const isCopyable = (item.type === 'application' || item.type === 'cv') && Boolean(item.body);

    const headerVisual = thumb
      ? `<img src="${esc(thumb)}" alt="" loading="lazy" class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover ring-2 ring-amber-300/70 bg-white shrink-0">`
      : `<span class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gradient-to-br from-emerald-900 to-emerald-700 text-amber-300 ring-2 ring-amber-300/70 flex items-center justify-center text-2xl sm:text-3xl shrink-0 shadow-xs" aria-hidden="true">${esc(tMeta.icon)}</span>`;

    return `
      <article class="portal-card bg-white rounded-2xl border border-emerald-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
        <div>
          <div class="h-1.5 bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" aria-hidden="true"></div>
          <div class="p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-950 border border-emerald-200">
                <span aria-hidden="true">${esc(tMeta.icon)}</span>
                <span>${esc(pickLoc(tMeta.label))}</span>
              </span>
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-950 border border-amber-200">${esc(langTag)}</span>
                <span class="text-[11px] font-semibold text-slate-500">${esc(formatDisplayDate(item.created_at))}</span>
              </div>
            </div>

            <div class="flex items-start gap-3">
              ${headerVisual}
              <div class="min-w-0 flex-1">
                <h3 class="font-nastaliq-title text-lg sm:text-xl font-extrabold text-emerald-950 leading-snug break-words">${esc(title)}</h3>
                ${item.author ? `<p class="text-xs font-bold text-emerald-800 mt-1">${esc(pickItemAuthor(item))}</p>` : ''}
                ${catLabel ? `<span class="inline-block mt-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${esc(catLabel)}</span>` : ''}
                ${(item.sourceBadge === 'authorized_original' || extUrl) ? `<span class="inline-flex items-center gap-1 mt-1 ms-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-900 border border-emerald-200">✓ ${esc(extUrl ? (getLang() === 'ar' ? 'رابط المصدر الأصلي' : getLang() === 'en' ? 'Original Source' : getLang() === 'hi' ? 'मूल स्रोत' : 'اصل ماخذ لنک') : (getLang() === 'ar' ? 'محتوى معتمد' : getLang() === 'en' ? 'Authorized' : getLang() === 'hi' ? 'अधिकृत सामग्री' : 'مستند مواد'))}</span>` : ''}
              </div>
            </div>

            ${desc ? `<p class="font-urdu-body text-sm text-slate-700 leading-relaxed line-clamp-3">${esc(desc)}</p>` : ''}

            ${item.metaInfo || item.fileName ? `
              <div class="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600 bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200/70">
                ${item.metaInfo ? `<span>⏱️ ${esc(pickItemMeta(item))}</span>` : ''}
                ${item.fileName ? `<span class="truncate max-w-[180px]" title="${esc(item.fileName)}">📎 ${esc(item.fileName)} ${item.fileSize ? `(${esc(formatBytes(item.fileSize))})` : ''}</span>` : ''}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="px-5 pb-5 pt-2 border-t border-slate-100 flex flex-wrap items-stretch gap-2">
          <button
            type="button"
            data-edu-read="${esc(item.id)}"
            class="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs transition min-h-[44px]"
          >
            <span aria-hidden="true">${item.type === 'audio' ? '🎧' : item.type === 'video' ? '▶️' : '👁️'}</span>
            <span>${esc(tEdu(item.type === 'audio' || item.type === 'video' ? 'edu.playViewBtn' : 'edu.readViewBtn'))}</span>
          </button>

          ${hasDownload ? `
            <button
              type="button"
              data-edu-download="${esc(item.id)}"
              class="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold text-xs transition min-h-[44px]"
              title="${esc(tEdu('edu.downloadBtn'))}"
            >
              <span aria-hidden="true">⬇️</span>
              <span>${esc(tEdu('edu.downloadShortBtn'))}</span>
            </button>
          ` : ''}

          ${isCopyable ? `
            <button
              type="button"
              data-edu-copy="${esc(item.id)}"
              class="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs transition min-h-[44px]"
            >
              <span aria-hidden="true">📋</span>
              <span>${esc(tEdu('edu.copyBtn'))}</span>
            </button>
          ` : ''}
        </div>
      </article>
    `;
  }

  /* --------------------------------------------------------------------------
   * Visitor Reader / Media Viewer / File Download
   * ------------------------------------------------------------------------ */
  function extractEmbedMediaHtml(url, type, dataUrl = '', fileType = '', fileName = '') {
    const src = dataUrl || url;
    if (!src) return '';

    const ytMatch = String(url || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      return `
        <div class="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-black">
          <iframe src="https://www.youtube.com/embed/${esc(ytMatch[1])}" class="w-full h-full" allowfullscreen loading="lazy" title="Video player"></iframe>
        </div>`;
    }

    const driveMatch = String(url || '').match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (driveMatch && !dataUrl) {
      return `
        <div class="w-full h-[360px] sm:h-[440px] rounded-xl overflow-hidden border border-emerald-200 bg-slate-100">
          <iframe src="https://drive.google.com/file/d/${esc(driveMatch[1])}/preview" class="w-full h-full" allow="autoplay" title="Document preview"></iframe>
        </div>`;
    }

    if (type === 'audio' || /^data:audio\//i.test(src) || /^audio\//i.test(fileType) || /\.(mp3|wav|ogg|m4a)(\?|$)/i.test(src)) {
      return `
        <div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
          <span class="block text-xs font-bold text-emerald-950">🎧 ${esc(fileName || tEdu('edu.audioPlayerLabel'))}</span>
          <audio controls preload="metadata" src="${esc(src)}" class="w-full"></audio>
        </div>`;
    }

    if (type === 'video' || /^data:video\//i.test(src) || /^video\//i.test(fileType) || /\.(mp4|webm)(\?|$)/i.test(src)) {
      return `
        <div class="rounded-xl overflow-hidden border border-slate-300 bg-black">
          <video controls preload="metadata" src="${esc(src)}" class="w-full max-h-[380px]"></video>
        </div>`;
    }

    if (type === 'image' || /^data:image\//i.test(src) || /^image\//i.test(fileType) || /\.(webp|png|jpe?g|gif)(\?|$)/i.test(src)) {
      return `
        <div class="rounded-xl overflow-hidden border border-emerald-200 bg-slate-50 text-center p-2">
          <img src="${esc(src)}" alt="" class="max-h-[420px] mx-auto rounded-lg object-contain">
        </div>`;
    }

    if (/^data:application\/pdf/i.test(src) || fileType === 'application/pdf' || /\.pdf(\?|$)/i.test(src)) {
      return `
        <div class="w-full h-[360px] sm:h-[460px] rounded-xl overflow-hidden border border-emerald-200 bg-slate-100">
          <iframe src="${esc(src)}" class="w-full h-full" title="PDF Viewer"></iframe>
        </div>`;
    }

    return '';
  }

  async function openEduReaderModal(itemId) {
    const item = eduState.items.find((i) => i.id === itemId);
    if (!item) return;

    eduState.activeReaderItemId = itemId;
    const dlg = document.getElementById('edu-reader-dialog');
    const badgeEl = document.getElementById('edu-reader-badge');
    const titleEl = document.getElementById('edu-reader-title');
    const bodyEl = document.getElementById('edu-reader-body');
    const footerEl = document.getElementById('edu-reader-footer');
    if (!dlg || !bodyEl || !footerEl) return;

    const targetLang = getLang();
    const tMeta = getTypeMeta(item.type);
    const page = getPageById(item.pageId);
    const catLabel = getCategoryLabel(item.category);
    if (badgeEl) badgeEl.textContent = `${tMeta.icon} ${pickLoc(tMeta.label, targetLang)} • ${page ? pickLoc(page.title, targetLang) : ''}`;
    if (titleEl) titleEl.textContent = pickItemTitle(item, targetLang);

    const extUrl = sanitizeHttpOrDataUrl(item.externalUrl, false);
    const thumb = sanitizeHttpOrDataUrl(item.thumbUrl, true);
    let embeddedDataUrl = '';
    let fileType = item.fileType || '';
    let fileName = item.fileName || '';

    bodyEl.innerHTML = `<p class="text-sm font-bold text-emerald-800">${esc(tEdu('edu.loadingContent'))}</p>`;
    footerEl.innerHTML = '';
    if (!dlg.open) dlg.showModal();

    if (item.hasFile) {
      const filePayload = await loadEduFilePayload(item.id);
      if (filePayload && (filePayload.blobUrl || filePayload.dataUrl)) {
        if (filePayload.blobUrl) {
          eduState.activePreviewBlobUrls.push(filePayload.blobUrl);
        }
        embeddedDataUrl = filePayload.blobUrl || sanitizeHttpOrDataUrl(filePayload.dataUrl, true);
        fileType = filePayload.fileType || fileType;
        fileName = filePayload.fileName || fileName;
      }
    }

    const mediaHtml = extractEmbedMediaHtml(extUrl, item.type, embeddedDataUrl, fileType, fileName);
    const finalFileHref = embeddedDataUrl || extUrl;
    const desc = pickItemDesc(item, targetLang);
    const authorText = pickItemAuthor(item, targetLang);
    const metaText = pickItemMeta(item, targetLang);
    let displayedBody = pickItemBody(item, targetLang);

    const cachedTx = (item.translations && item.translations[targetLang]) || {};
    const needsBodyTx = Boolean(item.body && !cachedTx.body && !(targetLang === 'ar' && item.bodyAr) && !(targetLang === 'en' && item.bodyEn) && needsDynamicTranslation(item.body, targetLang));
    const needsDescTx = Boolean(item.description && !cachedTx.description && !(targetLang === 'ar' && item.descriptionAr) && !(targetLang === 'en' && item.descriptionEn) && needsDynamicTranslation(item.description, targetLang));
    const needsTitleTx = Boolean(item.title && !cachedTx.title && !(targetLang === 'ar' && item.titleAr) && !(targetLang === 'en' && item.titleEn) && needsDynamicTranslation(item.title, targetLang));
    const needsAuthorTx = Boolean(item.author && !cachedTx.author && needsDynamicTranslation(item.author, targetLang));
    const needsMetaTx = Boolean(item.metaInfo && !cachedTx.metaInfo && needsDynamicTranslation(item.metaInfo, targetLang));

    bodyEl.innerHTML = `
      <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
        ${authorText ? `<span id="edu-reader-author" class="font-bold text-emerald-950">✍️ ${esc(authorText)}</span>` : ''}
        ${catLabel ? `<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold">${esc(catLabel)}</span>` : ''}
        ${metaText ? `<span id="edu-reader-meta" class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 font-bold">${esc(metaText)}</span>` : ''}
        <span class="ms-auto font-semibold">${esc(formatDisplayDate(item.created_at))}</span>
      </div>

      ${(needsBodyTx || needsDescTx || needsTitleTx) ? `
        <div id="edu-reader-translating-badge" class="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-bold text-amber-950 flex items-center gap-2">
          <span aria-hidden="true">🌐</span>
          <span>${esc(tEdu('edu.translatingArticle'))}</span>
        </div>
      ` : ''}

      ${thumb && !/^image\//i.test(fileType || '') ? `<img src="${esc(thumb)}" alt="" class="max-h-56 rounded-xl border border-emerald-200 object-contain mx-auto">` : ''}
      ${desc ? `<p id="edu-reader-desc" class="font-urdu-body text-sm sm:text-base font-semibold text-slate-700 bg-emerald-50/50 border border-emerald-200/80 rounded-xl p-3.5">${esc(desc)}</p>` : ''}
      ${mediaHtml}
      ${item.body ? `
        <div class="bg-amber-50/40 border border-amber-200/80 rounded-xl p-4 sm:p-5">
          <div id="edu-reader-body-text" class="font-urdu-body text-base sm:text-lg text-slate-900 whitespace-pre-wrap leading-relaxed select-all">${esc(displayedBody)}</div>
        </div>
      ` : ''}
    `;

    footerEl.innerHTML = `
      <div class="flex flex-wrap items-center gap-2">
        ${item.body ? `
          <button type="button" id="edu-reader-copy-btn" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-emerald-300 font-bold text-xs sm:text-sm min-h-[44px]">
            <span>📋</span>
            <span>${esc(tEdu('edu.copyBtn'))}</span>
          </button>
        ` : ''}
        ${finalFileHref ? `
          <a href="${esc(finalFileHref)}" target="_blank" rel="noopener noreferrer"${embeddedDataUrl ? ` download="${esc(fileName || 'madarisjob-resource')}"` : ''} class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm min-h-[44px]">
            <span>⬇️</span>
            <span>${esc(tEdu('edu.downloadBtn'))}</span>
          </a>
        ` : ''}
      </div>
      <button type="button" id="edu-reader-close-btn" class="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm min-h-[44px]">
        ${esc(tEdu('common.close'))}
      </button>
    `;

    const copyBtn = document.getElementById('edu-reader-copy-btn');
    if (copyBtn && item.body) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(displayedBody || item.body);
          copyBtn.querySelector('span:last-child').textContent = tEdu('edu.copiedLabel');
          toast(tEdu('edu.copiedLabel'));
          setTimeout(() => {
            if (copyBtn.isConnected) copyBtn.querySelector('span:last-child').textContent = tEdu('edu.copyBtn');
          }, 2200);
        } catch (err) {}
      });
    }
    const closeBtn = document.getElementById('edu-reader-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => dlg.close('close'));

    if (needsBodyTx || needsDescTx || needsTitleTx || needsAuthorTx || needsMetaTx) {
      const [txTitle, txDesc, txAuthor, txMeta, txBody] = await Promise.all([
        needsTitleTx ? translateEduTextAsync(item.title, targetLang) : Promise.resolve(null),
        needsDescTx ? translateEduTextAsync(item.description, targetLang) : Promise.resolve(null),
        needsAuthorTx ? translateEduTextAsync(item.author, targetLang) : Promise.resolve(null),
        needsMetaTx ? translateEduTextAsync(item.metaInfo, targetLang) : Promise.resolve(null),
        needsBodyTx ? translateEduTextAsync(item.body, targetLang) : Promise.resolve(null)
      ]);
      if (txTitle) setItemCachedTranslation(item, targetLang, 'title', txTitle);
      if (txDesc) setItemCachedTranslation(item, targetLang, 'description', txDesc);
      if (txAuthor) setItemCachedTranslation(item, targetLang, 'author', txAuthor);
      if (txMeta) setItemCachedTranslation(item, targetLang, 'metaInfo', txMeta);
      if (txBody) setItemCachedTranslation(item, targetLang, 'body', txBody);
      if (dlg.open && eduState.activeReaderItemId === itemId && getLang() === targetLang) {
        if (txTitle && titleEl) titleEl.textContent = txTitle;
        const dEl = document.getElementById('edu-reader-desc');
        if (txDesc && dEl) dEl.textContent = txDesc;
        const aEl = document.getElementById('edu-reader-author');
        if (txAuthor && aEl) aEl.textContent = `✍️ ${txAuthor}`;
        const mEl = document.getElementById('edu-reader-meta');
        if (txMeta && mEl) mEl.textContent = txMeta;
        const bEl = document.getElementById('edu-reader-body-text');
        if (txBody && bEl) {
          displayedBody = txBody;
          bEl.textContent = txBody;
        }
        const txBadge = document.getElementById('edu-reader-translating-badge');
        if (txBadge) txBadge.remove();
        renderEduPublicView();
      }
    }
  }

  async function triggerEduDownload(itemId) {
    const item = eduState.items.find((i) => i.id === itemId);
    if (!item) return;
    const extUrl = sanitizeHttpOrDataUrl(item.externalUrl, false);
    if (item.hasFile) {
      const payload = await loadEduFilePayload(item.id);
      const href = payload && (payload.blobUrl || payload.dataUrl);
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.download = payload.fileName || item.fileName || 'madarisjob-document';
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (payload.blobUrl) {
          setTimeout(() => { try { URL.revokeObjectURL(payload.blobUrl); } catch (err) {} }, 15000);
        }
        return;
      }
    }
    if (extUrl) {
      window.open(extUrl, '_blank', 'noopener,noreferrer');
    } else {
      openEduReaderModal(itemId);
    }
  }

  /* --------------------------------------------------------------------------
   * Admin Dashboard CMS (Upload / Edit / Delete / Categories / Custom Pages)
   * ------------------------------------------------------------------------ */
  function createCustomPageFromTitle(rawTitle) {
    const title = String(rawTitle || '').trim();
    if (!title) return null;
    const id = 'page_' + Date.now();
    const newPage = {
      id,
      icon: '📘',
      core: false,
      published: true,
      order: eduState.config.pages.length + 1,
      title: { ur: title, ar: title, en: title, hi: title },
      desc: { ur: '', ar: '', en: '', hi: '' }
    };
    eduState.config.pages.push(newPage);
    return newPage;
  }

  async function deleteEduPageById(pageId) {
    eduState.config.pages = eduState.config.pages.filter((p) => p.id !== pageId);
    eduState.config.deletedPageIds = [...new Set([...(eduState.config.deletedPageIds || []), pageId])];
    if (eduState.adminFilters.pageId === pageId) {
      eduState.adminFilters.pageId = 'all';
    }
    await persistEduConfig();
    renderEduNavPills();
    renderEduPublicView();
    renderEduAdminSidebarPages(true);
    renderEduAdminPane();
    if (document.getElementById('edu-pages-manager-dialog')?.open) {
      renderPagesManagerList();
    }
  }

  function renderEduAdminSidebarPages(isEduSectionActive = false) {
    const host = document.getElementById('admin-edu-pages-nav');
    if (!host) return;
    if (!isAdmin()) {
      host.innerHTML = '';
      return;
    }
    const counts = {};
    eduState.items.forEach((i) => {
      counts[i.pageId] = (counts[i.pageId] || 0) + 1;
    });

    // If a specific page is selected under edu_cms, shift highlight to that specific page button
    const topAllBtn = document.querySelector('.admin-nav-btn[data-admin-section="edu_cms"]');
    if (topAllBtn && isEduSectionActive) {
      const isOverview = eduState.adminFilters.pageId === 'all';
      topAllBtn.className = `admin-nav-btn flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-bold shrink-0 text-start min-h-[44px] border border-amber-400/25 ${
        isOverview ? 'text-white bg-emerald-700' : 'text-amber-300 hover:bg-slate-800'
      }`;
    }

    host.innerHTML = eduState.config.pages.map((pg) => {
      const selected = isEduSectionActive && eduState.adminFilters.pageId === pg.id;
      const cnt = counts[pg.id] || 0;
      return `
        <button
          type="button"
          data-edu-admin-sidebar-page="${esc(pg.id)}"
          class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold shrink-0 text-start min-h-[38px] transition ${
            selected
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:bg-slate-800 hover:text-amber-200'
          }"
        >
          <span class="truncate">${esc((pg.icon || '📘') + ' ' + pickLoc(pg.title))}</span>
          <span class="font-latin-num px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
            selected ? 'bg-slate-900 text-amber-300' : 'bg-slate-800 text-slate-300'
          }">${cnt}</span>
        </button>
      `;
    }).join('');
  }

  function renderEduAdminPane() {
    if (!isAdmin()) return;
    if (eduState.adminFilters.pageId !== 'all' && !eduState.config.pages.some((p) => p.id === eduState.adminFilters.pageId)) {
      eduState.adminFilters.pageId = 'all';
    }
    const allItems = eduState.items;
    const fPage = eduState.adminFilters.pageId;
    const activePageObj = fPage !== 'all' ? eduState.config.pages.find((p) => p.id === fPage) : null;
    const scopeItems = activePageObj ? allItems.filter((i) => i.pageId === activePageObj.id) : allItems;
    const pubCount = scopeItems.filter((i) => i.published !== false).length;
    const draftCount = scopeItems.length - pubCount;
    const pagesCount = eduState.config.pages.length;

    const mTotal = document.getElementById('edu-admin-metric-total');
    const mPub = document.getElementById('edu-admin-metric-pub');
    const mDraft = document.getElementById('edu-admin-metric-draft');
    const mPages = document.getElementById('edu-admin-metric-pages');
    if (mTotal) mTotal.textContent = String(scopeItems.length);
    if (mPub) mPub.textContent = String(pubCount);
    if (mDraft) mDraft.textContent = String(draftCount);
    if (mPages) mPages.textContent = String(pagesCount);

    renderEduAdminSidebarPages(true);

    // Page switcher pills inside CMS workspace
    const pillsHost = document.getElementById('edu-admin-page-pills');
    if (pillsHost) {
      const allSelected = !activePageObj;
      const allBtn = `
        <button type="button" data-edu-admin-pill="all" class="px-3 py-1.5 rounded-lg text-xs font-bold min-h-[36px] transition ${
          allSelected ? 'bg-emerald-800 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
        }">${esc(tEdu('edu.allPagesShort'))}</button>
      `;
      const pageBtns = eduState.config.pages.map((pg) => {
        const isSel = activePageObj && activePageObj.id === pg.id;
        return `
          <button type="button" data-edu-admin-pill="${esc(pg.id)}" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold min-h-[36px] transition ${
            isSel ? 'bg-emerald-800 text-white shadow-sm ring-1 ring-amber-400' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
          }">
            <span>${esc(pg.icon || '📘')}</span>
            <span>${esc(pickLoc(pg.title))}</span>
          </button>
        `;
      }).join('');
      pillsHost.innerHTML = allBtn + pageBtns;
    }

    // Active Page Header + Dedicated Post CTA + Per-Page Actions
    const paneTitle = document.getElementById('edu-admin-pane-title');
    const paneSub = document.getElementById('edu-admin-pane-subtitle');
    const addBtn = document.getElementById('edu-admin-add-item-btn');
    const pageActions = document.getElementById('edu-admin-page-actions');
    const togglePageBtn = document.getElementById('edu-admin-toggle-this-page-btn');
    const delConfirmBox = document.getElementById('edu-admin-delete-page-confirm');
    if (delConfirmBox) delConfirmBox.hidden = true;

    if (activePageObj) {
      const pageTitle = pickLoc(activePageObj.title);
      if (paneTitle) paneTitle.textContent = tEdu('edu.pageWorkspaceTitle', { icon: activePageObj.icon || '📘', page: pageTitle });
      if (paneSub) paneSub.textContent = pickLoc(activePageObj.desc) || tEdu('edu.adminSubtitle');
      if (addBtn) addBtn.textContent = tEdu('edu.postInPageBtn', { page: pageTitle });
      if (pageActions) pageActions.hidden = false;
      if (togglePageBtn) {
        const isPub = activePageObj.published !== false;
        togglePageBtn.textContent = tEdu(isPub ? 'edu.actionHide' : 'edu.actionPublish');
      }
    } else {
      if (paneTitle) paneTitle.textContent = tEdu('edu.adminTitle');
      if (paneSub) paneSub.textContent = tEdu('edu.allPagesWorkspaceDesc');
      if (addBtn) addBtn.textContent = tEdu('edu.addItemBtn');
      if (pageActions) pageActions.hidden = true;
    }

    const pSel = document.getElementById('edu-admin-page-filter');
    if (pSel) {
      const opts = eduState.config.pages.map((p) =>
        `<option value="${esc(p.id)}">${esc((p.icon || '') + ' ' + pickLoc(p.title))}</option>`
      ).join('');
      pSel.innerHTML = `<option value="all">${esc(tEdu('edu.allPagesOption'))}</option>${opts}`;
      pSel.value = fPage;
    }

    const q = eduState.adminFilters.query.trim().toLowerCase();
    const fStatus = eduState.adminFilters.status;

    const filtered = scopeItems
      .filter((item) => {
        const pub = item.published !== false;
        if (fStatus === 'published' && !pub) return false;
        if (fStatus === 'draft' && pub) return false;
        if (q) {
          const hay = [item.title, item.titleAr, item.titleEn, item.author, item.description, getCategoryLabel(item.category)].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

    const tbody = document.getElementById('edu-admin-items-body');
    if (!tbody) return;
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-sm font-bold text-slate-500">${esc(tEdu('edu.adminEmptyTable'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((item) => {
      const pg = getPageById(item.pageId);
      const tMeta = getTypeMeta(item.type);
      const pub = item.published !== false;
      return `
        <tr class="hover:bg-slate-50">
          <td class="px-3.5 py-3 align-top">
            <div class="font-bold text-slate-900">${esc(tMeta.icon)} ${esc(item.title)}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">${esc(item.author || '')} ${item.fileName ? `• 📎 ${esc(item.fileName)}` : ''}</div>
          </td>
          <td class="px-3.5 py-3 align-top text-xs font-bold text-emerald-900">${esc(pg ? pickLoc(pg.title) : item.pageId)}</td>
          <td class="px-3.5 py-3 align-top text-xs text-slate-700">${esc(getCategoryLabel(item.category))}</td>
          <td class="px-3.5 py-3 align-top text-xs whitespace-nowrap">
            <span class="px-2.5 py-0.5 rounded-full font-bold ${pub ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'}">
              ${esc(tEdu(pub ? 'edu.statusPublished' : 'edu.statusDraft'))}
            </span>
          </td>
          <td class="px-3.5 py-3 align-top text-xs text-slate-500 whitespace-nowrap">${esc(formatDisplayDate(item.created_at))}</td>
          <td class="px-3.5 py-3 align-top whitespace-nowrap">
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" data-edu-admin-action="edit" data-id="${esc(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs min-h-[34px]">${esc(tEdu('adminDash.actionEdit'))}</button>
              <button type="button" data-edu-admin-action="toggle" data-id="${esc(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs min-h-[34px]">${esc(tEdu(pub ? 'edu.actionHide' : 'edu.actionPublish'))}</button>
              <button type="button" data-edu-admin-action="delete" data-id="${esc(item.id)}" class="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs min-h-[34px]">${esc(tEdu('adminDash.actionDelete'))}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function populateEditorSelects() {
    const pageSel = document.getElementById('edu-edit-page');
    const catSel = document.getElementById('edu-edit-category');
    const typeSel = document.getElementById('edu-edit-type');

    if (pageSel) {
      const prev = pageSel.value;
      pageSel.innerHTML = eduState.config.pages.map((p) =>
        `<option value="${esc(p.id)}">${esc((p.icon || '') + ' ' + pickLoc(p.title))}</option>`
      ).join('') + `<option value="__new__">${esc(tEdu('edu.newPageOption'))}</option>`;
      if (prev && (prev === '__new__' || eduState.config.pages.some((p) => p.id === prev))) pageSel.value = prev;
    }

    if (catSel) {
      const prev = catSel.value;
      catSel.innerHTML = eduState.config.categories.map((c) =>
        `<option value="${esc(c.id)}">${esc(pickLoc(c.label))}</option>`
      ).join('') + `<option value="__new__">${esc(tEdu('edu.newCategoryOption'))}</option>`;
      if (prev && eduState.config.categories.some((c) => c.id === prev)) catSel.value = prev;
    }

    if (typeSel) {
      const prev = typeSel.value;
      typeSel.innerHTML = Object.entries(CONTENT_TYPES).map(([k, v]) =>
        `<option value="${esc(k)}">${esc(v.icon + ' ' + pickLoc(v.label))}</option>`
      ).join('');
      if (prev && CONTENT_TYPES[prev]) typeSel.value = prev;
    }
  }

  function updateEditorHeadingForPage() {
    const heading = document.getElementById('edu-editor-heading');
    if (!heading) return;
    if (eduState.editingItemId) {
      heading.textContent = tEdu('edu.editorEditHeading');
      return;
    }
    const pageSel = document.getElementById('edu-edit-page');
    const selectedId = pageSel ? pageSel.value : '';
    const pg = eduState.config.pages.find((p) => p.id === selectedId);
    if (pg) {
      heading.textContent = tEdu('edu.editorAddInPageHeading', { page: pickLoc(pg.title) });
    } else {
      heading.textContent = tEdu('edu.editorAddHeading');
    }
  }

  function openEduItemEditor(item = null) {
    if (!isAdmin()) return;
    const dlg = document.getElementById('edu-item-editor-dialog');
    const form = document.getElementById('edu-item-editor-form');
    if (!dlg || !form) return;

    form.reset();
    populateEditorSelects();
    eduState.editingItemId = item ? item.id : null;
    eduState.pendingFilePayload = null;
    eduState.pendingThumbUrl = item ? (item.thumbUrl || '') : '';

    const newPageInput = document.getElementById('edu-edit-page-new');
    if (newPageInput) { newPageInput.hidden = true; newPageInput.value = ''; }

    const newCatInput = document.getElementById('edu-edit-category-new');
    if (newCatInput) { newCatInput.hidden = true; newCatInput.value = ''; }

    const fileStatus = document.getElementById('edu-edit-file-status');
    const fileRemoveBtn = document.getElementById('edu-edit-file-remove');
    const thumbStatus = document.getElementById('edu-edit-thumb-status');

    if (item) {
      document.getElementById('edu-edit-page').value = item.pageId || eduState.config.pages[0]?.id || '__new__';
      document.getElementById('edu-edit-category').value = item.category || eduState.config.categories[0]?.id || 'quran_tajweed';
      document.getElementById('edu-edit-type').value = item.type || 'book';
      document.getElementById('edu-edit-lang').value = item.lang || 'ur';
      document.getElementById('edu-edit-title').value = item.title || '';
      document.getElementById('edu-edit-title-ar').value = item.titleAr || '';
      document.getElementById('edu-edit-title-en').value = item.titleEn || '';
      document.getElementById('edu-edit-author').value = item.author || '';
      document.getElementById('edu-edit-meta').value = item.metaInfo || '';
      document.getElementById('edu-edit-desc').value = item.description || '';
      document.getElementById('edu-edit-body').value = item.body || '';
      document.getElementById('edu-edit-ext-url').value = item.externalUrl || '';
      document.getElementById('edu-edit-thumb-url').value = (item.thumbUrl && !item.thumbUrl.startsWith('data:')) ? item.thumbUrl : '';
      document.getElementById('edu-edit-published').checked = item.published !== false;
      if (fileStatus) {
        fileStatus.textContent = item.fileName ? `📎 ${item.fileName} (${formatBytes(item.fileSize)})` : '';
      }
      if (fileRemoveBtn) fileRemoveBtn.hidden = !item.hasFile;
      if (thumbStatus) thumbStatus.textContent = (item.thumbUrl && item.thumbUrl.startsWith('data:')) ? '✓ تصویر محفوظ ہے' : '';
    } else {
      const targetPageId = (eduState.adminFilters.pageId && eduState.adminFilters.pageId !== 'all')
        ? eduState.adminFilters.pageId
        : (eduState.config.pages[0]?.id || '__new__');
      const pageSel = document.getElementById('edu-edit-page');
      if (pageSel) pageSel.value = targetPageId;
      if (targetPageId === '__new__' && newPageInput) {
        newPageInput.hidden = false;
      }
      document.getElementById('edu-edit-published').checked = true;
      if (fileStatus) fileStatus.textContent = '';
      if (fileRemoveBtn) fileRemoveBtn.hidden = true;
      if (thumbStatus) thumbStatus.textContent = '';
    }

    updateEditorHeadingForPage();
    dlg.showModal();
  }

  function renderPagesManagerList() {
    const listEl = document.getElementById('edu-pages-manager-list');
    const catsEl = document.getElementById('edu-categories-manager-list');
    if (listEl) {
      listEl.innerHTML = eduState.config.pages.map((pg) => `
        <div class="rounded-xl border border-slate-200 bg-white p-3 space-y-2" data-manage-page-id="${esc(pg.id)}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 font-bold text-sm text-emerald-950">
              <span>${esc(pg.icon || '📘')}</span>
              <span>${esc(pickLoc(pg.title))}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" data-page-action="toggle" data-page-id="${esc(pg.id)}" class="px-2.5 py-1 rounded-lg text-xs font-bold ${pg.published !== false ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'}">
                ${esc(tEdu(pg.published !== false ? 'edu.statusPublished' : 'edu.statusDraft'))}
              </button>
              <button type="button" data-page-action="ask-delete" data-page-id="${esc(pg.id)}" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold">${esc(tEdu('adminDash.actionDelete'))}</button>
            </div>
          </div>
          <div class="hidden rounded-lg bg-red-50 border border-red-200 p-2 flex-wrap items-center justify-between gap-2 text-xs" data-page-delete-confirm="${esc(pg.id)}">
            <span class="font-bold text-red-900">${esc(tEdu('edu.deletePageConfirm'))}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" data-page-action="confirm-delete" data-page-id="${esc(pg.id)}" class="px-2.5 py-1 rounded-md bg-red-600 text-white font-bold">${esc(tEdu('edu.deletePageYes'))}</button>
              <button type="button" data-page-action="cancel-delete" data-page-id="${esc(pg.id)}" class="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-slate-700 font-bold">${esc(tEdu('edu.deletePageNo'))}</button>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="text" data-page-field="titleUr" value="${esc(pg.title.ur || '')}" placeholder="اردو عنوان" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold">
            <input type="text" data-page-field="titleAr" value="${esc(pg.title.ar || '')}" placeholder="العنوان بالعربية" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
            <input type="text" data-page-field="titleEn" value="${esc(pg.title.en || '')}" placeholder="English Title" dir="ltr" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs">
          </div>
          <div class="flex justify-end">
            <button type="button" data-page-action="save-title" data-page-id="${esc(pg.id)}" class="px-3 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold">${esc(tEdu('edu.saveBtn'))}</button>
          </div>
        </div>
      `).join('');
    }

    if (catsEl) {
      catsEl.innerHTML = eduState.config.categories.map((cat) => `
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950">
          <span>${esc(pickLoc(cat.label))}</span>
          <button type="button" data-cat-delete="${esc(cat.id)}" class="text-red-600 hover:text-red-800 font-extrabold px-1" aria-label="Delete category">×</button>
        </span>
      `).join('');
    }
  }

  /* --------------------------------------------------------------------------
   * Event Binding & Initialization
   * ------------------------------------------------------------------------ */
  function wireEduEvents() {
    if (eduState.initialized) return;
    eduState.initialized = true;

    const navTabs = document.getElementById('edu-page-tabs');
    if (navTabs) {
      navTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-edu-page]');
        if (!btn) return;
        openEduPage(btn.dataset.eduPage);
      });
    }

    const backBtn = document.getElementById('edu-back-to-jobs-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (window.MadarisEduBridge && typeof window.MadarisEduBridge.switchToJobs === 'function') {
          window.MadarisEduBridge.switchToJobs();
        }
      });
    }

    const qInput = document.getElementById('edu-search-input');
    const cSel = document.getElementById('edu-category-filter');
    const tSel = document.getElementById('edu-type-filter');
    const lSel = document.getElementById('edu-lang-filter');
    const resetBtn = document.getElementById('edu-reset-filters-btn');
    const clearEduFilters = () => {
      eduState.filters = { query: '', category: 'all', type: 'all', lang: 'all' };
      if (qInput) qInput.value = '';
      if (cSel) cSel.value = 'all';
      if (tSel) tSel.value = 'all';
      if (lSel) lSel.value = 'all';
      renderEduPublicView();
    };
    if (qInput) qInput.addEventListener('input', (e) => { eduState.filters.query = e.target.value; renderEduPublicView(); });
    if (cSel) cSel.addEventListener('change', (e) => { eduState.filters.category = e.target.value; renderEduPublicView(); });
    if (tSel) tSel.addEventListener('change', (e) => { eduState.filters.type = e.target.value; renderEduPublicView(); });
    if (lSel) lSel.addEventListener('change', (e) => { eduState.filters.lang = e.target.value; renderEduPublicView(); });
    if (resetBtn) resetBtn.addEventListener('click', clearEduFilters);

    const grid = document.getElementById('edu-cards-grid');
    if (grid) {
      grid.addEventListener('click', async (e) => {
        const readBtn = e.target.closest('[data-edu-read]');
        if (readBtn) {
          openEduReaderModal(readBtn.dataset.eduRead);
          return;
        }
        const dlBtn = e.target.closest('[data-edu-download]');
        if (dlBtn) {
          triggerEduDownload(dlBtn.dataset.eduDownload);
          return;
        }
        const cpBtn = e.target.closest('[data-edu-copy]');
        if (cpBtn) {
          const item = eduState.items.find((i) => i.id === cpBtn.dataset.eduCopy);
          if (item && item.body) {
            try {
              const lang = getLang();
              let textToCopy = pickItemBody(item, lang);
              if (needsDynamicTranslation(item.body, lang) && !(lang === 'ar' && item.bodyAr) && !(lang === 'en' && item.bodyEn)) {
                textToCopy = await translateEduTextAsync(item.body, lang);
              }
              await navigator.clipboard.writeText(textToCopy || item.body);
              toast(tEdu('edu.copiedLabel'));
            } catch (err) {}
          }
          return;
        }
        if (e.target.closest('[data-edu-clear-filters]')) {
          clearEduFilters();
        }
      });
    }

    // Admin CMS Filters & Controls
    const admQ = document.getElementById('edu-admin-search-input');
    const admP = document.getElementById('edu-admin-page-filter');
    const admS = document.getElementById('edu-admin-status-filter');
    if (admQ) admQ.addEventListener('input', (e) => { eduState.adminFilters.query = e.target.value; renderEduAdminPane(); });
    if (admP) admP.addEventListener('change', (e) => { eduState.adminFilters.pageId = e.target.value; renderEduAdminPane(); });
    if (admS) admS.addEventListener('change', (e) => { eduState.adminFilters.status = e.target.value; renderEduAdminPane(); });

    // Per-page Sidebar navigation inside Admin Dashboard
    const admSidebarNav = document.getElementById('admin-edu-pages-nav');
    if (admSidebarNav) {
      admSidebarNav.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-edu-admin-sidebar-page]');
        if (!btn || !isAdmin()) return;
        eduState.adminFilters.pageId = btn.dataset.eduAdminSidebarPage;
        if (window.MadarisEduBridge && typeof window.MadarisEduBridge.openAdminEduSection === 'function') {
          window.MadarisEduBridge.openAdminEduSection();
        } else {
          renderEduAdminPane();
        }
      });
    }

    // Per-page quick switcher pills inside CMS workspace
    const admPills = document.getElementById('edu-admin-page-pills');
    if (admPills) {
      admPills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-edu-admin-pill]');
        if (!btn || !isAdmin()) return;
        eduState.adminFilters.pageId = btn.dataset.eduAdminPill;
        renderEduAdminPane();
      });
    }

    // Per-page quick actions in active page workspace
    const editThisPageBtn = document.getElementById('edu-admin-edit-this-page-btn');
    if (editThisPageBtn) {
      editThisPageBtn.addEventListener('click', () => {
        if (!isAdmin()) return;
        renderPagesManagerList();
        document.getElementById('edu-pages-manager-dialog')?.showModal();
      });
    }
    const toggleThisPageBtn = document.getElementById('edu-admin-toggle-this-page-btn');
    if (toggleThisPageBtn) {
      toggleThisPageBtn.addEventListener('click', async () => {
        if (!isAdmin()) return;
        const pg = eduState.config.pages.find((p) => p.id === eduState.adminFilters.pageId);
        if (!pg) return;
        pg.published = !(pg.published !== false);
        await persistEduConfig();
        renderEduNavPills();
        renderEduPublicView();
        renderEduAdminPane();
        toast(tEdu('edu.pageSavedToast'));
      });
    }
    const delThisPageBtn = document.getElementById('edu-admin-delete-this-page-btn');
    const delThisConfirm = document.getElementById('edu-admin-delete-page-confirm');
    const delThisYes = document.getElementById('edu-admin-delete-page-yes');
    const delThisCancel = document.getElementById('edu-admin-delete-page-cancel');
    if (delThisPageBtn && delThisConfirm) {
      delThisPageBtn.addEventListener('click', () => {
        delThisConfirm.hidden = !delThisConfirm.hidden;
      });
    }
    if (delThisCancel && delThisConfirm) {
      delThisCancel.addEventListener('click', () => {
        delThisConfirm.hidden = true;
      });
    }
    if (delThisYes) {
      delThisYes.addEventListener('click', async () => {
        if (!isAdmin() || eduState.adminFilters.pageId === 'all') return;
        const id = eduState.adminFilters.pageId;
        if (delThisConfirm) delThisConfirm.hidden = true;
        await deleteEduPageById(id);
        toast(tEdu('edu.deletedToast'), 'danger');
      });
    }

    const admAddBtn = document.getElementById('edu-admin-add-item-btn');
    if (admAddBtn) admAddBtn.addEventListener('click', () => openEduItemEditor(null));

    const admPagesBtn = document.getElementById('edu-admin-manage-pages-btn');
    if (admPagesBtn) {
      admPagesBtn.addEventListener('click', () => {
        if (!isAdmin()) return;
        renderPagesManagerList();
        document.getElementById('edu-pages-manager-dialog')?.showModal();
      });
    }

    const admBody = document.getElementById('edu-admin-items-body');
    if (admBody) {
      admBody.addEventListener('click', async (e) => {
        if (!isAdmin()) return;
        const btn = e.target.closest('[data-edu-admin-action]');
        if (!btn) return;
        const action = btn.dataset.eduAdminAction;
        const id = btn.dataset.id;
        const item = eduState.items.find((i) => i.id === id);
        if (!item) return;

        if (action === 'edit') {
          openEduItemEditor(item);
        } else if (action === 'toggle') {
          item.published = !(item.published !== false);
          item.updated_at = new Date().toISOString();
          await persistEduItems();
          renderEduNavPills();
          renderEduPublicView();
          renderEduAdminPane();
          toast(tEdu('edu.savedToast'));
        } else if (action === 'delete') {
          eduState.items = eduState.items.filter((i) => i.id !== id);
          if (item.hasFile) await saveEduFilePayload(id, null);
          await persistEduItems();
          renderEduNavPills();
          renderEduPublicView();
          renderEduAdminPane();
          toast(tEdu('edu.deletedToast'), 'danger');
        }
      });
    }

    // Editor Modal Events
    const pageSelect = document.getElementById('edu-edit-page');
    const newPageInput = document.getElementById('edu-edit-page-new');
    if (pageSelect && newPageInput) {
      pageSelect.addEventListener('change', () => {
        const isNew = pageSelect.value === '__new__';
        newPageInput.hidden = !isNew;
        updateEditorHeadingForPage();
        if (isNew) newPageInput.focus();
      });
    }

    const catSelect = document.getElementById('edu-edit-category');
    const newCatInput = document.getElementById('edu-edit-category-new');
    if (catSelect && newCatInput) {
      catSelect.addEventListener('change', () => {
        const isNew = catSelect.value === '__new__';
        newCatInput.hidden = !isNew;
        if (isNew) newCatInput.focus();
      });
    }

    const fileInput = document.getElementById('edu-edit-file-input');
    const fileStatus = document.getElementById('edu-edit-file-status');
    const fileRemoveBtn = document.getElementById('edu-edit-file-remove');
    if (fileInput) {
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        eduState.uploadingFile = true;
        if (fileStatus) fileStatus.textContent = tEdu('edu.compressingFile');
        try {
          const tempId = eduState.editingItemId || ('edu-' + Date.now());
          const compressed = await prepareSmartCompressedFile(file);
          const ratioPct = compressed.originalSize > 0 && compressed.storedSize < compressed.originalSize
            ? Math.round((1 - (compressed.storedSize / compressed.originalSize)) * 100)
            : 0;
          const summaryBadge = ratioPct > 1
            ? `✓ ${compressed.fileName} • ${formatBytes(compressed.originalSize)} → ${formatBytes(compressed.storedSize)} (${ratioPct}% کمپریس • اوریجنل کوالٹی)`
            : `✓ ${compressed.fileName} • ${formatBytes(compressed.storedSize)} (100% اوریجنل کوالٹی)`;

          // Upload directly to Storage bucket if enabled (using compressed WebP for images, original file for binary media)
          const bucketBlob = /^image\//i.test(compressed.fileType) ? compressed.blob : file;
          const storageUrl = await tryUploadToSupabaseStorage(tempId, bucketBlob, compressed.fileName, compressed.fileType);
          if (storageUrl) {
            document.getElementById('edu-edit-ext-url').value = storageUrl;
            eduState.pendingFilePayload = { cleared: true, fileName: compressed.fileName, fileType: compressed.fileType, fileSize: compressed.storedSize };
            if (fileStatus) fileStatus.textContent = `☁️ ${summaryBadge}`;
            if (fileRemoveBtn) fileRemoveBtn.hidden = false;
          } else {
            if (compressed.storedSize > MAX_DB_FILE_BYTES) {
              fileInput.value = '';
              eduState.pendingFilePayload = null;
              if (fileStatus) fileStatus.textContent = tEdu('edu.fileTooLargeHint');
              toast(tEdu('edu.fileTooLargeHint'), 'danger');
              return;
            }
            eduState.pendingFilePayload = compressed;
            if (fileStatus) fileStatus.textContent = summaryBadge;
            if (fileRemoveBtn) fileRemoveBtn.hidden = false;
          }
        } catch (err) {
          if (fileStatus) fileStatus.textContent = tEdu('mediaForm.readError');
        } finally {
          eduState.uploadingFile = false;
        }
      });
    }
    if (fileRemoveBtn) {
      fileRemoveBtn.addEventListener('click', () => {
        if (fileInput) fileInput.value = '';
        eduState.pendingFilePayload = { removed: true };
        if (fileStatus) fileStatus.textContent = '';
        fileRemoveBtn.hidden = true;
      });
    }

    const thumbFileInput = document.getElementById('edu-edit-thumb-file');
    const thumbStatus = document.getElementById('edu-edit-thumb-status');
    if (thumbFileInput) {
      thumbFileInput.addEventListener('change', async () => {
        const f = thumbFileInput.files && thumbFileInput.files[0];
        if (!f || !/^image\//i.test(f.type || '')) return;
        try {
          eduState.pendingThumbUrl = await compressImageForEdu(f);
          document.getElementById('edu-edit-thumb-url').value = '';
          if (thumbStatus) thumbStatus.textContent = '✓ تصویر تیار ہے';
        } catch (err) {}
      });
    }

    const editorForm = document.getElementById('edu-item-editor-form');
    if (editorForm) {
      editorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin() || eduState.uploadingFile) return;

        let pageId = document.getElementById('edu-edit-page').value;
        if (pageId === '__new__') {
          const customPageTitle = (document.getElementById('edu-edit-page-new').value || '').trim();
          if (!customPageTitle) {
            document.getElementById('edu-edit-page-new').focus();
            return;
          }
          const createdPage = createCustomPageFromTitle(customPageTitle);
          pageId = createdPage.id;
          eduState.adminFilters.pageId = pageId;
          await persistEduConfig();
        }

        let categoryId = document.getElementById('edu-edit-category').value;
        if (categoryId === '__new__') {
          const customCatName = (document.getElementById('edu-edit-category-new').value || '').trim();
          if (!customCatName) {
            document.getElementById('edu-edit-category-new').focus();
            return;
          }
          categoryId = 'cat_' + Date.now();
          eduState.config.categories.push({
            id: categoryId,
            label: { ur: customCatName, ar: customCatName, en: customCatName, hi: customCatName }
          });
          await persistEduConfig();
        }

        const existing = eduState.editingItemId ? eduState.items.find((i) => i.id === eduState.editingItemId) : null;
        const itemId = existing ? existing.id : ('edu-' + Date.now());
        const thumbUrlTyped = sanitizeHttpOrDataUrl(document.getElementById('edu-edit-thumb-url').value, false);
        const resolvedThumb = thumbUrlTyped || eduState.pendingThumbUrl || '';
        const extUrl = sanitizeHttpOrDataUrl(document.getElementById('edu-edit-ext-url').value, false);

        let hasFile = existing ? Boolean(existing.hasFile) : false;
        let fileName = existing ? (existing.fileName || '') : '';
        let fileType = existing ? (existing.fileType || '') : '';
        let fileSize = existing ? (existing.fileSize || 0) : 0;

        if (eduState.pendingFilePayload) {
          if (eduState.pendingFilePayload.removed) {
            await saveEduFilePayload(itemId, null);
            hasFile = false; fileName = ''; fileType = ''; fileSize = 0;
          } else if (eduState.pendingFilePayload.cleared) {
            hasFile = false;
            fileName = eduState.pendingFilePayload.fileName || '';
            fileType = eduState.pendingFilePayload.fileType || '';
            fileSize = eduState.pendingFilePayload.fileSize || 0;
          } else if (eduState.pendingFilePayload.b64 || eduState.pendingFilePayload.dataUrl) {
            const stEl = document.getElementById('edu-edit-file-status');
            const ok = await saveEduFilePayload(itemId, eduState.pendingFilePayload, (done, total) => {
              if (stEl && total > 1) stEl.textContent = `☁️ اپلوڈ ہو رہا ہے (${done}/${total})...`;
            });
            if (!ok) {
              toast(tEdu('edu.uploadFailedToast'), 'danger');
              return;
            }
            hasFile = true;
            fileName = eduState.pendingFilePayload.fileName;
            fileType = eduState.pendingFilePayload.fileType;
            fileSize = eduState.pendingFilePayload.originalSize || eduState.pendingFilePayload.fileSize;
          }
        }

        const nextItem = {
          id: itemId,
          pageId: pageId || (eduState.config.pages[0]?.id || 'library'),
          category: categoryId,
          type: document.getElementById('edu-edit-type').value || 'article',
          lang: document.getElementById('edu-edit-lang').value || 'ur',
          title: (document.getElementById('edu-edit-title').value || '').trim(),
          titleAr: (document.getElementById('edu-edit-title-ar').value || '').trim(),
          titleEn: (document.getElementById('edu-edit-title-en').value || '').trim(),
          author: (document.getElementById('edu-edit-author').value || '').trim(),
          metaInfo: (document.getElementById('edu-edit-meta').value || '').trim(),
          description: (document.getElementById('edu-edit-desc').value || '').trim(),
          body: (document.getElementById('edu-edit-body').value || '').trim(),
          externalUrl: extUrl,
          thumbUrl: resolvedThumb,
          hasFile,
          fileName,
          fileType,
          fileSize,
          published: document.getElementById('edu-edit-published').checked,
          created_at: existing ? existing.created_at : new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        if (existing) {
          eduState.items = eduState.items.map((i) => (i.id === itemId ? nextItem : i));
        } else {
          eduState.items = [nextItem, ...eduState.items];
        }

        await persistEduItems();
        document.getElementById('edu-item-editor-dialog').close('saved');
        renderEduNavPills();
        renderEduPublicView();
        renderEduAdminPane();
        toast(tEdu('edu.savedToast'));
        pretranslateAdminItem(itemId);
      });
    }

    // Pages & Categories Manager
    const newPageForm = document.getElementById('edu-new-page-form');
    if (newPageForm) {
      newPageForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const titleUr = (document.getElementById('edu-new-page-title-ur').value || '').trim();
        const titleAr = (document.getElementById('edu-new-page-title-ar').value || '').trim() || titleUr;
        const titleEn = (document.getElementById('edu-new-page-title-en').value || '').trim() || titleUr;
        const icon = (document.getElementById('edu-new-page-icon').value || '').trim() || '📘';
        const descUr = (document.getElementById('edu-new-page-desc-ur').value || '').trim();
        if (!titleUr) return;

        const id = 'page_' + Date.now();
        eduState.config.pages.push({
          id,
          icon,
          core: false,
          published: true,
          order: eduState.config.pages.length + 1,
          title: { ur: titleUr, ar: titleAr, en: titleEn, hi: titleUr },
          desc: { ur: descUr, ar: descUr, en: descUr, hi: descUr }
        });
        await persistEduConfig();
        newPageForm.reset();
        renderPagesManagerList();
        renderEduNavPills();
        renderEduAdminPane();
        toast(tEdu('edu.pageSavedToast'));
      });
    }

    const newCatForm = document.getElementById('edu-new-cat-form');
    if (newCatForm) {
      newCatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const labelUr = (document.getElementById('edu-new-cat-ur').value || '').trim();
        if (!labelUr) return;
        eduState.config.categories.push({
          id: 'cat_' + Date.now(),
          label: { ur: labelUr, ar: labelUr, en: labelUr, hi: labelUr }
        });
        await persistEduConfig();
        newCatForm.reset();
        renderPagesManagerList();
        renderEduPublicView();
        toast(tEdu('edu.savedToast'));
      });
    }

    const pagesMgrList = document.getElementById('edu-pages-manager-list');
    if (pagesMgrList) {
      pagesMgrList.addEventListener('click', async (e) => {
        if (!isAdmin()) return;
        const btn = e.target.closest('[data-page-action]');
        if (!btn) return;
        const pageId = btn.dataset.pageId;
        const action = btn.dataset.pageAction;
        const pg = eduState.config.pages.find((p) => p.id === pageId);
        if (!pg) return;

        if (action === 'toggle') {
          pg.published = !(pg.published !== false);
          await persistEduConfig();
        } else if (action === 'save-title') {
          const card = btn.closest('[data-manage-page-id]');
          const u = (card.querySelector('[data-page-field="titleUr"]').value || '').trim();
          const a = (card.querySelector('[data-page-field="titleAr"]').value || '').trim();
          const en = (card.querySelector('[data-page-field="titleEn"]').value || '').trim();
          if (u) pg.title.ur = u;
          if (a) pg.title.ar = a;
          if (en) pg.title.en = en;
          await persistEduConfig();
        } else if (action === 'ask-delete') {
          const box = pagesMgrList.querySelector(`[data-page-delete-confirm="${CSS.escape ? CSS.escape(pageId) : pageId}"]`);
          if (box) { box.classList.toggle('hidden'); box.classList.toggle('flex'); }
          return;
        } else if (action === 'cancel-delete') {
          const box = pagesMgrList.querySelector(`[data-page-delete-confirm="${CSS.escape ? CSS.escape(pageId) : pageId}"]`);
          if (box) { box.classList.add('hidden'); box.classList.remove('flex'); }
          return;
        } else if (action === 'confirm-delete' || action === 'delete') {
          await deleteEduPageById(pageId);
          toast(tEdu('edu.deletedToast'), 'danger');
          return;
        }
        renderPagesManagerList();
        renderEduNavPills();
        renderEduPublicView();
        renderEduAdminSidebarPages(true);
        renderEduAdminPane();
        toast(tEdu('edu.pageSavedToast'));
      });
    }

    const restoreDefaultsBtn = document.getElementById('edu-restore-default-pages-btn');
    if (restoreDefaultsBtn) {
      restoreDefaultsBtn.addEventListener('click', async () => {
        if (!isAdmin()) return;
        const existingMap = new Map(eduState.config.pages.map((p) => [p.id, p]));
        DEFAULT_PAGES.forEach((def) => {
          if (!existingMap.has(def.id)) existingMap.set(def.id, structuredClone(def));
        });
        const defIds = new Set(DEFAULT_PAGES.map((p) => p.id));
        eduState.config.deletedPageIds = (eduState.config.deletedPageIds || []).filter((id) => !defIds.has(id));
        eduState.config.pages = Array.from(existingMap.values()).sort((a, b) => (a.order || 99) - (b.order || 99));
        await persistEduConfig();
        renderPagesManagerList();
        renderEduNavPills();
        renderEduPublicView();
        renderEduAdminSidebarPages(true);
        renderEduAdminPane();
        toast(tEdu('edu.pagesRestoredToast'));
      });
    }

    const catsMgrList = document.getElementById('edu-categories-manager-list');
    if (catsMgrList) {
      catsMgrList.addEventListener('click', async (e) => {
        if (!isAdmin()) return;
        const del = e.target.closest('[data-cat-delete]');
        if (!del) return;
        const catId = del.dataset.catDelete;
        eduState.config.categories = eduState.config.categories.filter((c) => c.id !== catId);
        eduState.config.deletedCategoryIds = [...new Set([...(eduState.config.deletedCategoryIds || []), catId])];
        await persistEduConfig();
        renderPagesManagerList();
        renderEduPublicView();
        toast(tEdu('edu.deletedToast'), 'danger');
      });
    }

    const readerDlg = document.getElementById('edu-reader-dialog');
    if (readerDlg) {
      readerDlg.addEventListener('close', () => {
        eduState.activeReaderItemId = null;
        while (eduState.activePreviewBlobUrls.length) {
          const u = eduState.activePreviewBlobUrls.pop();
          try { URL.revokeObjectURL(u); } catch (err) {}
        }
      });
    }

    // Check URL hash (#edu-library, etc.) on boot
    try {
      const h = decodeURIComponent(window.location.hash || '');
      if (h.startsWith('#edu-')) {
        const slug = h.slice(5);
        setTimeout(() => openEduPage(slug), 120);
      }
    } catch (err) {}
  }

  window.MadarisEduHub = {
    init: async function () {
      wireEduEvents();
      const cachedCfg = readJsonCache(LOCAL_CACHE_CONFIG, null);
      if (cachedCfg) eduState.config = normalizeConfig(cachedCfg);
      const cachedItemsObj = readJsonCache(LOCAL_CACHE_ITEMS, null);
      if (cachedItemsObj && Array.isArray(cachedItemsObj.items)) {
        eduState.items = mergeBuiltInStarterTranslations(cachedItemsObj.items);
      } else {
        eduState.items = STARTER_ITEMS.slice();
      }
      renderEduNavPills();
      renderEduPublicView();
      await syncEduFromCloud();
    },
    onJobTabSelected: function () {
      const panel = document.getElementById('panel-education');
      if (panel) panel.hidden = true;
      const geoBar = document.getElementById('geo-corridor-bar');
      if (geoBar) geoBar.hidden = false;
      renderEduNavPills();
      try {
        if (window.location.hash && window.location.hash.startsWith('#edu-') && window.history && window.history.replaceState) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (err) {}
    },
    onLanguageChanged: function () {
      const lang = getLang();
      renderEduNavPills();
      renderEduPublicView();
      translateVisibleEduContent(lang);
      const dlg = document.getElementById('edu-reader-dialog');
      if (dlg && dlg.open && eduState.activeReaderItemId) {
        openEduReaderModal(eduState.activeReaderItemId);
      }
      if (isAdmin()) {
        renderEduAdminSidebarPages();
        renderEduAdminPane();
      }
    },
    onAdminSectionChanged: function (section) {
      const jobsPane = document.getElementById('admin-jobs-workspace');
      const eduPane = document.getElementById('admin-edu-cms-pane');
      const showEdu = section === 'edu_cms' && isAdmin();
      if (showEdu && jobsPane) jobsPane.hidden = true;
      if (eduPane) eduPane.hidden = !showEdu;
      renderEduAdminSidebarPages(showEdu);
      if (showEdu) renderEduAdminPane();
    },
    selectAdminPage: function (pageId) {
      eduState.adminFilters.pageId = pageId || 'all';
    },
    getActiveReaderItemId: function () {
      return eduState.activeReaderItemId || '';
    },
    openPage: openEduPage,
    refreshFromCloud: syncEduFromCloud
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { window.MadarisEduHub.init(); });
  } else {
    window.MadarisEduHub.init();
  }
})();

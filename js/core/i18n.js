/* ================= СИСТЕМА ЛОКАЛИЗАЦИИ (8 ЯЗЫКОВ) ================= */

const SUPPORTED_LANGUAGES = [
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" }
];

const I18N_STORAGE_KEY = "svtz_game_lang_v1";
const I18N_LEGACY_STORAGE_KEY = "chtmz_game_lang_v1";

const I18N_DICTIONARY = [
  // --- 1. Завод, HUD, посты и участки цеха ---
  ["Трактор-Тайкун: Завод СВТЗ", "Tractor Tycoon: SVTZ Plant", "拖拉机大亨：СВТЗ工厂", "Tractor Tycoon: Planta SVTZ", "Traktor-Tycoon: Werk SVTZ", "Traktör Kralı: SVTZ Fabrikası", "Tractor Tycoon: Fábrica SVTZ", "قطب الجرارات: مصنع SVTZ"],
  ["Симулятор тракторного завода СВТЗ", "SVTZ Tractor Factory Simulator", "СВТЗ拖拉机厂模拟器", "Simulador de Fábrica de Tractores SVTZ", "Traktorenwerk-Simulator SVTZ", "SVTZ Traktör Fabrikası Simülatörü", "Simulador da Fábrica de Tratores SVTZ", "محاكي مصنع الجرارات SVTZ"],
  ["Директор СВТЗ", "SVTZ Director", "СВТЗ厂长", "Director de SVTZ", "Werksleiter SVTZ", "SVTZ Müdürü", "Diretor da SVTZ", "مدير SVTZ"],
  ["СБОРОЧНЫЙ ЦЕХ", "ASSEMBLY SHOP", "总装车间", "TALLER DE MONTAJE", "MONTAGEHALLE", "MONTAJ ATÖLYESİ", "OFICINA DE MONTAGEM", "ورشة التجميع"],
  ["Цех дооснащения", "Retrofit Shop", "改装车间", "Taller de Equipamiento", "Umrüstwerkstatt", "Donanım Atölyesi", "Oficina de Equipamento", "ورشة التجهيز"],
  ["МОДЕЛЬ", "MODEL", "型号", "MODELO", "MODELL", "MODEL", "MODELO", "طراز"],
  ["ПОСТ", "POST", "工位", "PUESTO", "STATION", "İSTASYON", "POSTO", "محطة"],
  ["Кабин:", "Cabins:", "驾驶室：", "Cabinas:", "Kabinen:", "Kabin:", "Cabines:", "كبائن:"],
  ["Стеллаж:", "Rack:", "货架：", "Estante:", "Regal:", "Raf:", "Prateleira:", "رف:"],
  ["Отстойник:", "Depot:", "车库：", "Depósito:", "Depot:", "Depo:", "Depósito:", "مستودع:"],
  ["СТЕНА ИСПЫТАНИЙ ОТК", "QC TEST BENCH", "质检测试台", "BANCO DE PRUEBAS CC", "QS-PRÜFSTAND", "KK TEST TEZGAHI", "BANCADA DE TESTES CQ", "منصة اختبار الجودة"],
  ["ПОКРАСОЧНАЯ КАМЕРА", "PAINT BOOTH", "喷漆室", "CABINA DE PINTURA", "LACKIERKABINE", "BOYA KABİNİ", "CABINE DE PINTURA", "غرفة الطلاء"],
  ["ВЫЕЗД НА СКЛАД", "WAREHOUSE EXIT", "出库通道", "SALIDA AL ALMACÉN", "LAGERAUSFAHRT", "DEPO ÇIKIŞI", "SAÍDA PARA ESTOQUE", "مخرج المستودع"],
  ["ОТК: Брак!", "QC: Defect!", "质检：故障！", "CC: ¡Fallo!", "QS: Defekt!", "KK: Arıza!", "CQ: Defeito!", "الجودة: عطل!"],
  ["Доставка:", "Delivery:", "配送：", "Entrega:", "Lieferung:", "Teslimat:", "Entrega:", "التوصيل:"],
  ["Скидка -25%:", "Discount -25%:", "-25% 折扣：", "Descuento -25%:", "Rabatt -25%:", "%25 İndirim:", "Desconto -25%:", "خصم -25%:"],
  ["Смена:", "Shift:", "班次：", "Turno:", "Schicht:", "Vardiya:", "Turno:", "مناوبة:"],
  ["1. Сборка кабины", "1. Cabin Assembly", "1. 驾驶室总装", "1. Montaje de cabina", "1. Kabinenmontage", "1. Kabin Montajı", "1. Montagem da cabine", "1. تجميع الكابينة"],
  ["2. Силовая установка", "2. Powertrain", "2. 动力总成", "2. Grupo motriz", "2. Antriebsstrang", "2. Güç Ünitesi", "2. Grupo motopropulsor", "2. وحدة الطاقة"],
  ["3. Охлаждение и капот", "3. Cooling & Hood", "3. 冷却与引擎盖", "3. Refrigeración y capó", "3. Kühlung & Haube", "3. Soğutma ve Kaput", "3. Arrefecimento e capô", "3. التبريد والغطاء"],
  ["4. Монтаж кабины", "4. Cabin Mounting", "4. 驾驶室吊装", "4. Montaje de cabina", "4. Kabinenaufbau", "4. Kabin Kurulumu", "4. Instalação da cabine", "4. تركيب الكابينة"],
  ["5. Ходовая часть", "5. Undercarriage", "5. 行走机构", "5. Tren de rodaje", "5. Fahrwerk", "5. Yürüyüş Takımı", "5. Material rodante", "5. هيكل الحركة"],
  ["Ремонт на ОТК!", "QC Repair!", "质检返修！", "¡Reparación CC!", "QS-Reparatur!", "KK Onarımı!", "Reparo no CQ!", "إصلاح الجودة!"],
  ["Разбор деталей", "Unpacking Parts", "拆解零件", "Desembalando piezas", "Teile auspacken", "Parça Açma", "Desembalando peças", "تفريغ القطع"],
  ["Бригадир на пост", "Foreman to Post", "班长顶岗", "Capataz al puesto", "Vorarbeiter an Station", "Ekip Başı İstasyona", "Encarregado ao posto", "رئيس العمال للمحطة"],
  ["Запуск поста", "Starting Post", "启动工位", "Iniciando puesto", "Station starten", "İstasyon Başlatma", "Iniciando posto", "تشغيل المحطة"],
  ["Рассказ о посте", "Explaining Post", "讲解工位", "Explicando puesto", "Station erklären", "İstasyonu Anlatıyor", "Explicando posto", "شرح المحطة"],

  // --- 2. Модели тракторов, детали и навеска ---
  ["СВТЗ-310 «Трудяга»", "SVTZ-310 «Toiler»", "СВТЗ-310 «勤劳者»", "SVTZ-310 «Trabajador»", "SVTZ-310 «Schaffer»", "SVTZ-310 «Emekçi»", "SVTZ-310 «Trabalhador»", "SVTZ-310 «الكادح»"],
  ["СВТЗ-310.1 «Бурлак»", "SVTZ-310.1 «Burlak»", "СВТЗ-310.1 «纤夫»", "SVTZ-310.1 «Burlak»", "SVTZ-310.1 «Burlak»", "SVTZ-310.1 «Burlak»", "SVTZ-310.1 «Burlak»", "SVTZ-310.1 «بورلاك»"],
  ["СВТЗ-320 «Тайголом»", "SVTZ-320 «Taiga Breaker»", "СВТЗ-320 «破林者»", "SVTZ-320 «Rompetaiga»", "SVTZ-320 «Taigabrecher»", "SVTZ-320 «Tayga Kıran»", "SVTZ-320 «Quebra-Taiga»", "SVTZ-320 «كاسر التايغا»"],
  ["СВТЗ-410Г «Мамонт»", "SVTZ-410G «Mammoth»", "СВТЗ-410Г «猛犸象»", "SVTZ-410G «Mamut»", "SVTZ-410G «Mammut»", "SVTZ-410G «Mamut»", "SVTZ-410G «Mamute»", "SVTZ-410G «الماموث»"],
  ["СВТЗ-500 «Титановоз»", "SVTZ-500 «Titan Hauler»", "СВТЗ-500 «泰坦重卡»", "SVTZ-500 «Titán»", "SVTZ-500 «Titan»", "SVTZ-500 «Titan»", "SVTZ-500 «Titã»", "SVTZ-500 «العملاق»"],
  ["СВТЗ-410Г", "SVTZ-410G", "СВТЗ-410Г", "SVTZ-410G", "SVTZ-410G", "SVTZ-410G", "SVTZ-410G", "SVTZ-410G"],
  ["СВТЗ-310", "SVTZ-310", "СВТЗ-310", "SVTZ-310", "SVTZ-310", "SVTZ-310", "SVTZ-310", "SVTZ-310"],
  ["Каркас кабины", "Cabin Frame", "驾驶室框架", "Bastidor de cabina", "Kabinenrahmen", "Kabin İskeleti", "Estrutura da cabine", "هيكل الكابينة"],
  ["Остекление кабины", "Cabin Glazing", "驾驶室玻璃", "Acristalamiento de cabina", "Kabinenverglasung", "Kabin Camları", "Vidros da cabine", "زجاج الكابينة"],
  ["Приборная панель", "Dashboard", "仪表盘", "Panel de instrumentos", "Armaturenbrett", "Gösterge Paneli", "Painel de instrumentos", "لوحة العدادات"],
  ["Дизель «Молот-4Ц»", "Diesel «Hammer-4C»", "«重锤-4C»柴油机", "Diésel «Martillo-4C»", "Diesel «Hammer-4Z»", "Dizel «Çekiç-4S»", "Diesel «Martelo-4C»", "ديزل «المطرقة-4»"],
  ["Дизель «Грохот-V8»", "Diesel «Thunder-V8»", "«轰鸣-V8»柴油机", "Diésel «Trueno-V8»", "Diesel «Donner-V8»", "Dizel «Gürültü-V8»", "Diesel «Trovão-V8»", "ديزل «الرعد-V8»"],
  ["Дизель «Титан-V12»", "Diesel «Titan-V12»", "«泰坦-V12»柴油机", "Diésel «Titán-V12»", "Diesel «Titan-V12»", "Dizel «Titan-V12»", "Diesel «Titã-V12»", "ديزل «تيتان-V12»"],
  ["КПП механическая", "Manual Gearbox", "机械变速箱", "Caja manual", "Schaltgetriebe", "Manuel Şanzıman", "Câmbio manual", "ناقل حركة يدوي"],
  ["КПП усиленная", "Reinforced Gearbox", "加强型变速箱", "Caja reforzada", "Verstärktes Getriebe", "Güçlendirilmiş Şanzıman", "Câmbio reforçado", "ناقل حركة معزز"],
  ["Радиатор охлаждения", "Cooling Radiator", "冷却散热器", "Radiador de refrigeración", "Kühler", "Soğutma Radyatörü", "Radiador de arrefecimento", "مبرد التبريد"],
  ["Капот стандартный", "Standard Hood", "标准引擎盖", "Capó estándar", "Standard-Motorhaube", "Standart Kaput", "Capô padrão", "غطاء محرك قياسي"],
  ["Капот усиленный", "Reinforced Hood", "加强型引擎盖", "Capó reforzado", "Verstärkte Motorhaube", "Güçlendirilmiş Kaput", "Capô reforçado", "غطاء محرك معزز"],
  ["Виброопоры кабины", "Cabin Vibro-Mounts", "驾驶室减震支座", "Soportes antivibración", "Kabinenschwingungsdämpfer", "Kabin Titreşim Takozları", "Coxins da cabine", "حوامل اهتزاز الكابينة"],
  ["Колесо стандартное", "Standard Wheel", "标准车轮", "Rueda estándar", "Standardrad", "Standart Tekerlek", "Roda padrão", "عجلة قياسية"],
  ["Колесо широкое", "Wide Wheel", "宽幅车轮", "Rueda ancha", "Breitreifen", "Geniş Tekerlek", "Roda larga", "عجلة عريضة"],
  ["Колесо карьерное 6×6", "Quarry Wheel 6×6", "6×6矿用巨轮", "Rueda minera 6×6", "Muldenkipper-Rad 6×6", "Maden Tekerleği 6×6", "Roda de mineração 6×6", "عجلة محاجر 6×6"],
  ["Гусеничная лента", "Crawler Track Belt", "履带总成", "Oruga de tracción", "Raupenkette", "Palet Bandı", "Esteira de tração", "سير جنزير"],
  ["Крыло стандартное", "Standard Fender", "标准挡泥板", "Guardabarros estándar", "Standard-Kotflügel", "Standart Çamurluk", "Para-lama padrão", "رفرف قياسي"],
  ["Крыло усиленное", "Reinforced Fender", "加强型挡泥板", "Guardabarros reforzado", "Verstärkter Kotflügel", "Güçlendirilmiş Çamurluk", "Para-lama reforçado", "رفرف معزز"],
  ["Фронтальный ковш", "Front Bucket", "前装载铲斗", "Pala frontal", "Frontschaufel", "Ön Kova", "Caçamba frontal", "جرافة أمامية"],
  ["Бульдозерный отвал", "Bulldozer Blade", "推土铲", "Hoja topadora", "Planierschild", "Buldozer Bıçağı", "Lâmina de trator", "شفرة جرافة"],
  ["Лесной захват", "Forestry Log Grab", "木材抓具", "Pinza forestal", "Forstgreifer", "Orman Tomruk Kıskacı", "Garra florestal", "خطاف أخشاب"],
  ["Коммунальная щётка", "Utility Sweeper Brush", "市政清扫刷", "Cepillo municipal", "Kehrmaschinenbürste", "Belediye Süpürgesi", "Vassoura urbana", "فرشاة تنظيف"],
  ["Экскаваторный ковш", "Excavator Bucket", "挖掘机铲斗", "Cazo excavador", "Baggerschaufel", "Ekskavatör Kovası", "Caçamba escavadeira", "جرافة حفار"],
  ["Трелёвочная лебёдка", "Skidding Winch", "集材绞盘", "Cabrestante forestal", "Forstseilwinde", "Tomruk Vinci", "Guincho florestal", "ونش سحب"],
  ["Ковш", "Bucket", "铲斗", "Pala", "Schaufel", "Kova", "Caçamba", "جرافة"],
  ["Отвал", "Blade", "推土铲", "Hoja", "Schild", "Bıçak", "Lâmina", "شفرة"],
  ["Захват", "Log Grab", "抓具", "Pinza", "Greifer", "Kıskaç", "Garra", "خطاف"],
  ["Щётка", "Brush", "清扫刷", "Cepillo", "Bürste", "Süpürge", "Vassoura", "فرشاة"],
  ["Экскаватор", "Excavator", "挖掘斗", "Excavadora", "Bagger", "Ekskavatör", "Escavadeira", "حفار"],
  ["Лебёдка", "Winch", "绞盘", "Cabrestante", "Seilwinde", "Vinç", "Guincho", "ونش"],

  // --- 3. Персонал, оборудование, цеха и НИОКР ---
  ["Инструмент:", "Tool:", "工具：", "Herramienta:", "Werkzeug:", "Alet:", "Ferramenta:", "الأداة:"],
  ["Обувь:", "Footwear:", "工靴：", "Calzado:", "Schuhwerk:", "Ayakkabı:", "Calçado:", "الأحذية:"],
  ["В штате", "Hired", "在职", "En plantilla", "Eingestellt", "Kadrolu", "Contratado", "موظف"],
  ["Бригадир", "Foreman", "班组长", "Capataz", "Vorarbeiter", "Ekip Başı", "Encarregado", "رئيس العمال"],
  ["Мастер цеха", "Shop Master", "车间工长", "Maestro de taller", "Werkstattmeister", "Atölye Ustası", "Mestre de oficina", "مشرف الورشة"],
  ["Ускорение постов и авто-подмена на ОТК", "Speeds up stations and auto-replaces at QC", "加速工位作业并在质检台自动替补", "Acelera puestos y reemplaza en CC", "Beschleunigt Stationen und vertritt bei QS", "İstasyonları hızlandırır ve KK'da yedek olur", "Acelera postos e substitui no CQ", "يسرع المحطات ويحل تلقائياً في الجودة"],
  ["Автозапуск свободных постов линии", "Auto-starts idle line stations", "自动启动产线空闲工位", "Inicia automáticamente puestos libres", "Startet freie Stationen automatisch", "Boş istasyonları otomatik başlatır", "Inicia automaticamente postos livres", "يشغل المحطات الفارغة تلقائياً"],
  ["Макс. уровень", "Max Level", "最高等级", "Nivel máximo", "Max. Stufe", "Maks. Seviye", "Nível máximo", "الحد الأقصى للمستوى"],
  ["Макс. ур.", "Max Lvl", "已满级", "Nv. máx.", "Max. St.", "Maks. Sv.", "Nv. máx.", "أقصى مستوى"],
  ["Макс.", "Max", "已满", "Máx.", "Max.", "Maks.", "Máx.", "أقصى"],
  ["След. ур.:", "Next lvl:", "下一级：", "Sig. nv.:", "Nächste St.:", "Sonraki sv.:", "Próx. nv.:", "المستوى التالي:"],
  ["След.:", "Next:", "下一级：", "Sig.:", "Nächste:", "Sonraki:", "Próx.:", "التالي:"],
  ["Техническое обслуживание", "Technical Maintenance", "技术保养", "Mantenimiento técnico", "Technische Wartung", "Teknik Bakım", "Manutenção técnica", "الصيانة الفنية"],
  ["Провести ТО", "Perform Maint.", "执行保养", "Hacer mant.", "Wartung starten", "Bakım Yap", "Fazer manut.", "إجراء صيانة"],
  ["Текущий износ линии:", "Current line wear:", "当前产线磨损：", "Desgaste actual de línea:", "Aktueller Linienverschleiß:", "Mevcut hat aşınması:", "Desgaste atual da linha:", "التآكل الحالي للخط:"],
  ["Стеллажи:", "Racks:", "货架容量：", "Estantes:", "Regale:", "Raflar:", "Prateleiras:", "الأرفف:"],
  ["Скорость тележек", "Trolley speed", "轨道车速度", "Velocidad de carros", "Wagengeschwindigkeit", "Vagon hızı", "Velocidade dos carros", "سرعة العربات"],
  ["Скорость кран-балки", "Overhead crane speed", "桥式起重机速度", "Velocidad de grúa", "Krangeschwindigkeit", "Vinç hızı", "Velocidade do guindaste", "سرعة الرافعة"],
  ["Склад техники:", "Tractor warehouse:", "成品拖拉机库容：", "Almacén de tractores:", "Traktorenlager:", "Traktör deposu:", "Estoque de tratores:", "مستودع الجرارات:"],
  ["Установка ковшей, отвалов и лебёдок", "Mounting buckets, blades, and winches", "安装铲斗、推土铲和绞盘", "Montaje de palas, hojas y cabrestantes", "Montage von Schaufeln, Schildern & Winden", "Kova, bıçak ve vinç montajı", "Montagem de caçambas, lâminas e guinchos", "تركيب الجرافات والشفرات والونش"],
  ["Сервисный центр СВТЗ", "SVTZ Service Center", "СВТЗ服务中心", "Centro de servicio SVTZ", "Servicezentrum SVTZ", "SVTZ Servis Merkezi", "Centro de serviço SVTZ", "مركز خدمة SVTZ"],
  ["Промышленные экскурсии", "Industrial Excursions", "工业参观团", "Excursiones industriales", "Industrieführungen", "Sanayi Gezileri", "Excursões industriais", "جولات صناعية"],
  ["Федеральная сеть СВТЗ (4 lvl)", "Federal Network SVTZ (4 lvl)", "СВТЗ全国服务网 (4级)", "Red federal SVTZ (nv. 4)", "Föderales Netz SVTZ (St. 4)", "Federal SVTZ Ağı (4 sv.)", "Rede federal SVTZ (nv. 4)", "الشبكة الفيدرالية SVTZ (مستوى 4)"],
  ["Международный форум", "International Forum", "国际论坛", "Foro internacional", "Internationales Forum", "Uluslararası Forum", "Fórum internacional", "منتدى دولي"],
  ["Автоматический склад-пост", "Automated Station Rack", "自动化工位货架", "Estante automático", "Automatikregal", "Otomatik İstasyon Rafı", "Prateleira automática", "رف محطة آلي"],
  ["Авто-платформа (4 lvl)", "Auto Platform (4 lvl)", "自动轨道平台 (4级)", "Plataforma auto (nv. 4)", "Auto-Plattform (St. 4)", "Otomatik Platform (4 sv.)", "Plataforma auto (nv. 4)", "منصة آلية (مستوى 4)"],
  ["Авто-кран кабины (4 lvl)", "Auto Cabin Crane (4 lvl)", "自动吊装行车 (4级)", "Grúa automática (nv. 4)", "Auto-Kabinenkran (St. 4)", "Otomatik Vinç (4 sv.)", "Guindaste automático (nv. 4)", "رافعة آلية (مستوى 4)"],
  ["Логистический хаб СВТЗ", "SVTZ Logistics Hub", "СВТЗ物流枢纽", "Centro logístico SVTZ", "Logistik-Hub SVTZ", "SVTZ Lojistik Merkezi", "Centro logístico SVTZ", "مركز لوجستيات SVTZ"],
  ["Фонд модернизации НИОКР (Инвестиции в завод)", "R&D Modernization Fund (Factory Investments)", "研发现代化基金（工厂投资）", "Fondo de modernización I+D", "F&E-Modernisierungsfonds", "Ar-Ge Modernizasyon Fonu", "Fundo de modernização P&D", "صندوق تحديث البحث والتطوير"],
  ["Фонд модернизации", "Modernization Fund", "现代化改造基金", "Fondo de modernización", "Modernisierungsfonds", "Modernizasyon Fonu", "Fundo de modernização", "صندوق التحديث"],
  ["Спецэмали быстрой сушки", "Quick-Dry Special Enamels", "快干特种珐琅漆", "Esmaltes de secado rápido", "Schnelltrocknende Spezialemaille", "Hızlı Kuruyan Özel Emaye", "Esmaltes de secagem rápida", "مينا خاصة سريعة الجفاف"],
  ["Ускоряет малярную камеру на всех линиях на 10% за уровень", "Speeds up paint booth on all lines by 10% per level", "每级使所有产线喷漆室速度提升10%", "Acelera la cabina de pintura un 10% por nivel", "Beschleunigt Lackierkabine um 10% pro Stufe", "Boya kabinini seviye başına %10 hızlandırır", "Acelera cabine de pintura em 10% por nível", "يسرع غرفة الطلاء بنسبة 10% لكل مستوى"],
  // --- 4. Магазин, склад, бустеры, VIP и Госбанк ---
  ["Магазин", "Shop", "商店", "Tienda", "Shop", "Mağaza", "Loja", "المتجر"],
  ["Снабжение", "Supply Shop", "物资采购", "Suministros", "Versorgung", "Tedarik", "Suprimentos", "التوريد"],
  ["Запчасти", "Parts", "零件", "Piezas", "Teile", "Parçalar", "Peças", "القطع"],
  ["Персонал", "Staff", "人员", "Personal", "Personal", "Personel", "Pessoal", "الموظفون"],
  ["Цеха", "Workshops", "车间", "Talleres", "Werkstätten", "Atölyeler", "Oficinas", "الورش"],
  ["Развитие", "R&D / Upgrades", "研发升级", "Desarrollo", "Entwicklung", "Geliştirme", "Desenvolvimento", "التطوير"],
  ["⚡ Бустеры и VIP", "⚡ Boosters & VIP", "⚡ 增益与VIP", "⚡ Potenciadores y VIP", "⚡ Booster & VIP", "⚡ Güçlendiriciler ve VIP", "⚡ Impulsionadores e VIP", "⚡ المعززات وVIP"],
  ["🏦 Госбанк", "🏦 State Bank", "🏦 国家银行", "🏦 Banco Estatal", "🏦 Staatsbank", "🏦 Devlet Bankası", "🏦 Banco Estatal", "🏦 البنك الحكومي"],
  ["Склад завода СВТЗ", "SVTZ Plant Warehouse", "СВТЗ工厂仓库", "Almacén de Planta SVTZ", "Werkslager SVTZ", "SVTZ Fabrika Deposu", "Armazém da Fábrica SVTZ", "مستودع مصنع SVTZ"],
  ["🚜 Готовая техника", "🚜 Finished Tractors", "🚜 成品拖拉机", "🚜 Maquinaria lista", "🚜 Fertige Traktoren", "🚜 Hazır Traktörler", "🚜 Tratores Prontos", "🚜 الجرارات الجاهزة"],
  ["📦 Запасные детали", "📦 Spare Parts", "📦 备用零件", "📦 Piezas de repuesto", "📦 Ersatzteile", "📦 Yedek Parçalar", "📦 Peças de Reposição", "📦 قطع الغيار"],
  ["Склад:", "Warehouse:", "仓库：", "Almacén:", "Lager:", "Depo:", "Estoque:", "المستودع:"],
  ["Линия:", "Line:", "产线：", "Línea:", "Linie:", "Hat:", "Linha:", "الخط:"],
  ["Цех:", "Shop:", "车间：", "Taller:", "Werkstatt:", "Atölye:", "Oficina:", "الورشة:"],
  ["Цена машины:", "Unit price:", "单机售价：", "Precio unidad:", "Maschinenpreis:", "Araç fiyatı:", "Preço da unidade:", "سعر الوحدة:"],
  ["Тракторокомплект:", "Tractor Kit:", "拖拉机全套零件：", "Kit de tractor:", "Traktorsatz:", "Traktör Seti:", "Kit de trator:", "طقم جرار:"],
  ["Добавить в корзину все детали на 1 машину", "Add all parts for 1 tractor to cart", "将1台拖拉机的全部零件加入购物车", "Añadir todas las piezas para 1 tractor", "Alle Teile für 1 Traktor in den Warenkorb", "1 traktör için tüm parçaları sepete ekle", "Adicionar todas as peças para 1 trator", "أضف جميع قطع جرار واحد إلى السلة"],
  ["+1 комплект", "+1 Kit", "+1套零件", "+1 Kit", "+1 Satz", "+1 Set", "+1 Kit", "+1 طقم"],
  ["В корзине:", "In cart:", "购物车内：", "En el carrito:", "Im Warenkorb:", "Sepette:", "No carrinho:", "في السلة:"],
  ["Итого к оплате:", "Total to pay:", "应付总计：", "Total a pagar:", "Gesamtbetrag:", "Ödenecek toplam:", "Total a pagar:", "الإجمالي للدفع:"],
  ["Заказать", "Order", "订购", "Pedir", "Bestellen", "Sipariş Ver", "Pedir", "طلب"],
  ["Дефицит под активные контракты", "Deficit for Active Contracts", "当前合同零件缺口", "Déficit para contratos activos", "Fehlbestand für aktive Verträge", "Aktif sözleşmeler için eksik", "Déficit para contratos ativos", "نقص للعقود النشطة"],
  ["Автоматически добрать недостающие детали для текущих заказов", "Auto-add missing parts for current orders to cart", "自动将当前订单缺少的零件加入购物车", "Añadir automáticamente piezas faltantes", "Fehlende Teile automatisch hinzufügen", "Mevcut siparişler için eksik parçaları ekle", "Adicionar peças faltantes automaticamente", "إضافة القطع الناقصة تلقائياً للطلبات الحالية"],
  ["Добрать", "Auto-Fill", "一键补齐", "Completar", "Auffüllen", "Tamamla", "Completar", "إكمال"],
  ["Чистая выручка:", "Net revenue:", "净收入：", "Ingresos netos:", "Nettoerlös:", "Net gelir:", "Receita líquida:", "صافي الإيرادات:"],
  ["Продать", "Sell", "出售", "Vender", "Verkaufen", "Sat", "Vender", "بيع"],
  ["Идеальный ОТК (+5%)", "Perfect QC (+5%)", "完美质检 (+5%)", "CC perfecto (+5%)", "Perfekte QS (+5%)", "Kusursuz KK (+%5)", "CQ perfeito (+5%)", "جودة مثالية (+5%)"],
  ["(с учётом 15% премии бригаде)", "(after 15% brigade bonus)", "（已扣除15%班组奖金）", "(con 15% bono de brigada)", "(inkl. 15% Brigadeprämie)", "(%15 ekip primi dahil)", "(com 15% bônus da brigada)", "(بعد خصم 15% مكافأة الفريق)"],

  // --- 5. Бустеры, VIP-улучшения и Госбанк ---
  ["Временные бустеры (Реклама или Червонцы)", "Temporary Boosters (Ads or Chervontsy)", "临时增益（广告或金卢布）", "Potenciadores temporales", "Temporäre Booster", "Geçici Güçlendiriciler", "Impulsionadores temporários", "معززات مؤقتة"],
  ["Постоянные VIP-улучшения (навсегда)", "Permanent VIP Upgrades (Forever)", "永久VIP升级（终身有效）", "Mejoras VIP permanentes", "Dauerhafte VIP-Upgrades", "Kalıcı VIP Yükseltmeleri", "Melhorias VIP permanentes", "ترقيات VIP دائمة"],
  ["Реклама", "Ad", "广告", "Anuncio", "Werbung", "Reklam", "Anúncio", "إعلان"],
  ["Субсидии за рекламу (до 00:00)", "Ad Subsidies (until 00:00)", "广告补贴（00:00前）", "Subsidios por anuncios", "Werbe-Zuschüsse", "Reklam Destekleri", "Subsídios por anúncios", "دعم الإعلانات"],
  ["Обмен червонцев на бюджет", "Exchange Chervontsy for Budget", "金卢布兑换工厂预算", "Cambiar Chervontsy por presupuesto", "Tscherwonzen gegen Budget tauschen", "Çervonets'i Bütçeye Çevir", "Trocar Chervontsy por orçamento", "استبدال العملات الذهبية بالميزانية"],
  ["Пополнение червонцев", "Top Up Chervontsy", "充值金卢布", "Recargar Chervontsy", "Tscherwonzen aufladen", "Çervonets Yükle", "Recarregar Chervontsy", "شحن العملات الذهبية"],
  ["Смотреть", "Watch", "观看", "Ver", "Ansehen", "İzle", "Assistir", "مشاهدة"],
  ["Ударная смена (15 мин)", "Shock Shift (15 min)", "突击班次（15分钟）", "Turno de choque (15 min)", "Stoßschicht (15 Min.)", "Şok Vardiyası (15 dk)", "Turno de choque (15 min)", "مناوبة صدمة (15 دقيقة)"],
  ["Отключает износ оборудования на всех линиях и ускоряет сборку на +15%", "Disables equipment wear on all lines and speeds up assembly by +15%", "禁用所有产线设备磨损并将装配速度提高+15%", "Desactiva el desgaste del equipo y acelera el montaje +15%", "Deaktiviert Anlagenverschleiß und beschleunigt Montage um +15%", "Tüm hatlarda aşınmayı devre dışı bırakır ve montajı +%15 hızlandırır", "Desativa o desgaste e acelera a montagem em +15%", "يعطل تآكل المعدات ويسرع التجميع بنسبة +15%"],
  ["Премия Минпромторга (20 мин)", "Ministry Bonus (20 min)", "工贸部奖金（20分钟）", "Bono del Ministerio (20 min)", "Ministeriumsprämie (20 Min.)", "Bakanlık Primi (20 dk)", "Bônus do Ministério (20 min)", "مكافأة الوزارة (20 دقيقة)"],
  ["Увеличивает денежную выручку с продаж и контрактов на +25%", "Increases cash revenue from sales and contracts by +25%", "使销售和合同的现金收入提高+25%", "Aumenta los ingresos por ventas y contratos un +25%", "Erhöht Gelderlöse aus Verkäufen und Verträgen um +25%", "Satış ve sözleşme gelirlerini +%25 artırır", "Aumenta a receita de vendas e contratos em +25%", "يزيد الإيرادات النقدية من المبيعات والعقود بنسبة +25%"],
  ["Двойной опыт наставника (20 мин)", "Double Mentor XP (20 min)", "导师双倍经验（20分钟）", "Doble XP de mentor (20 min)", "Doppelte Mentor-EP (20 Min.)", "Çift Usta XP'si (20 dk)", "XP duplo de mentor (20 min)", "خبرة مضاعفة للمرشد (20 دقيقة)"],
  ["Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей", "Doubles (×2) director XP and speeds up fitter rank progression", "使厂长经验翻倍(×2)并加快钳工等级提升", "Duplica (×2) la XP de director y acelera rangos de mecánicos", "Verdoppelt (×2) Werksleiter-EP und Schlosser-Aufstieg", "Müdür XP'sini ikiye katlar (×2) ve usta terfilerini hızlandırır", "Dobra (×2) o XP de diretor e acelera patentes", "يضاعف (×2) خبرة المدير ويسرع ترقية الفنيين"],
  ["Аварийный спецрейс снабжения", "Emergency Supply Run", "紧急特种补给专列", "Envío especial de emergencia", "Notfall-Sonderlieferung", "Acil Özel Tedarik Seferi", "Entrega especial de emergência", "رحلة إمداد طارئة خاصة"],
  ["Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии", "Instantly delivers a parts kit for 1 tractor of the current line to warehouse", "立即向仓库运送当前产线1台拖拉机的全套零件", "Entrega al instante un kit de piezas para 1 tractor de la línea actual", "Liefert sofort einen Teilesatz für 1 Traktor der aktuellen Linie", "Mevcut hattın 1 traktörü için parça setini anında depoya teslim eder", "Entrega instantaneamente um kit de peças para 1 trator da linha atual", "يسلم فوراً مجموعة قطع لجرار واحد من الخط الحالي إلى المستودع"],
  ["Срочный госзаказ на биржу", "Urgent State Order to Exchange", "交易所紧急国家订单", "Pedido estatal urgente a bolsa", "Dringender Staatsauftrag", "Borsaya Acil Devlet Siparişi", "Pedido estatal urgente na bolsa", "طلب حكومي عاجل للبورصة"],
  ["Обновляет биржу контрактов и добавляет выгодный государственный заказ", "Refreshes the contract exchange and adds a lucrative state order", "刷新合同交易所并添加一份高利润国家订单", "Actualiza la bolsa de contratos y añade un pedido estatal", "Aktualisiert die Vertragsbörse und fügt einen lukrativen Staatsauftrag hinzu", "Sözleşme borsasını yeniler ve kazançlı bir devlet siparişi ekler", "Atualiza a bolsa de contratos e adiciona um pedido estatal", "يحدث بورصة العقود ويضيف طلباً حكومياً مربحاً"],
  ["Золотой пропуск подрядчика", "Contractor Golden Pass", "承包商黄金通行证", "Pase Dorado de Contratista", "Goldener Auftragnehmer-Pass", "Müteahhit Altın Kartı", "Passe Dourado de Empreiteiro", "تصريح المقاول الذهبي"],
  ["+1 слот активных контрактов и +15% времени на срочные госзаказы", "+1 active contract slot and +15% time for urgent state orders", "+1个进行中合同槽位，紧急国家订单时间+15%", "+1 ranura de contrato activo y +15% tiempo en pedidos urgentes", "+1 aktiver Vertragsslot und +15% Zeit für dringende Staatsaufträge", "+1 aktif sözleşme yuvası ve acil devlet siparişlerinde +%15 süre", "+1 vaga de contrato ativo e +15% de tempo em pedidos urgentes", "+1 خانة عقد نشط و+15% وقت للطلبات الحكومية العاجلة"],
  ["Экспортная ливрея СВТЗ", "SVTZ Export Livery", "СВТЗ出口专属涂装", "Librea de exportación SVTZ", "SVTZ Export-Lackierung", "SVTZ İhracat Boyası", "Pintura de exportação SVTZ", "طلاء التصدير SVTZ"],
  // --- 6. Биржа контрактов, заказчики и План дня ---
  ["Биржа контрактов и План дня", "Contracts & Daily Plan", "合同交易所与每日计划", "Bolsa de Contratos y Plan Diario", "Vertragsbörse & Tagesplan", "Sözleşme Borsası ve Günlük Plan", "Bolsa de Contratos e Plano Diário", "بورصة العقود والخطة اليومية"],
  ["🏛️ Госконтракты", "🏛️ State Orders", "🏛️ 国家合同", "🏛️ Contratos Estatales", "🏛️ Staatsaufträge", "🏛️ Devlet Sözleşmeleri", "🏛️ Contratos Estatais", "🏛️ العقود الحكومية"],
  ["📋 План дня", "📋 Daily Plan", "📋 每日计划", "📋 Plan Diario", "📋 Tagesplan", "📋 Günlük Plan", "📋 Plano Diário", "📋 الخطة اليومية"],
  ["Активные контракты", "Active Contracts", "进行中的合同", "Contratos activos", "Aktive Verträge", "Aktif sözleşmeler", "Contratos ativos", "العقود النشطة"],
  ["Доступные заказы", "Available Orders", "可接订单", "Pedidos disponibles", "Verfügbare Aufträge", "Mevcut siparişler", "Pedidos disponíveis", "الطلبات المتاحة"],
  ["Требуется:", "Required:", "需要：", "Se requiere:", "Erforderlich:", "Gerekli:", "Necessário:", "مطلوب:"],
  ["Взять", "Accept", "接受", "Aceptar", "Annehmen", "Kabul et", "Aceitar", "قبول"],
  ["Сдать", "Deliver", "交付", "Entregar", "Liefern", "Teslim et", "Entregar", "تسليم"],
  ["Срочный", "Urgent", "加急", "Urgente", "Eilig", "Acil", "Urgente", "عاجل"],
  ["Нет активных контрактов", "No active contracts", "暂无进行中的合同", "Sin contratos activos", "Keine aktiven Verträge", "Aktif sözleşme yok", "Sem contratos ativos", "لا توجد عقود نشطة"],
  ["Выберите заказ ниже.", "Select an order below.", "请在下方选择订单。", "Selecciona un pedido abajo.", "Wähle unten einen Auftrag.", "Aşağıdan bir sipariş seçin.", "Selecione um pedido abaixo.", "اختر طلباً أدناه."],

  ["СПК «Заветы Урожая»", "APC «Harvest Covenants»", "«丰收遗训»合作社", "Cooperativa «Cosecha»", "LPG «Ernte-Vermächtnis»", "«Hasat» Kooperatifi", "Cooperativa «Colheita»", "تعاونية «الحصاد»"],
  ["ООО «СнегПоКоленоДорСтрой»", "LLC «KneeDeepSnow RoadBuild»", "«齐膝深雪筑路»公司", "S.L. «NieveHastaLaRodilla»", "GmbH «KnietieferSchnee-Bau»", "«DizBoyuKar Yolİnşaat» Ltd.", "Ltda. «NeveNoJoelho Obras»", "شركة «طرق الثلج العميق»"],
  ["Колхоз «Светлый Путь в Тупик»", "Kolkhoz «Bright Path to Dead-End»", "«通往死胡同的光明之路»集体农庄", "Koljós «Camino Brillante»", "Kolchose «Heller Weg»", "«Çıkmaz Aydınlık Yol» Kolhozu", "Kolkhoz «Caminho Brilhante»", "مزرعة «الطريق المشرق»"],
  ["АРТЕЛЬ «ТяниТолкайСельхоз»", "Artel «PushMe-PullYou Agro»", "«推拉农业»劳动组合", "Artel «TiraYAfloja Agro»", "Artel «ZiehDrück-Agrar»", "«İtÇek Tarım» Birliği", "Artel «PuxaEmpurra Agro»", "جمعية «الزراعة المشتركة»"],
  ["АО «КартошкаФриАгро»", "JSC «FrenchFries Agro»", "«炸薯条农业»股份公司", "S.A. «PatatasFritas Agro»", "AG «PommesFrites-Agrar»", "«PatatesKızartması Tarım» A.Ş.", "S.A. «BatataFrita Agro»", "شركة «البطاطس الزراعية»"],
  ["ЗАО «ЯмаНаЯмеАвтодор»", "CJSC «PotholeOnPothole Roads»", "«坑洼连连公路»股份公司", "S.A. «BacheTrasBache»", "AG «Schlagloch-Straßenbau»", "«ÇukurÜstüneÇukur Yol» A.Ş.", "S.A. «BuracoSobreBuraco»", "شركة «طرق الحفر»"],
  ["АО «ГлавТайгаЛесПром»", "JSC «MainTaiga Timber»", "«主泰加林木材»股份公司", "S.A. «TaigaMaderera»", "AG «HauptTaiga-Forst»", "«AnaTayga Orman» A.Ş.", "S.A. «TaigaMadeireira»", "شركة «غابات التايغا»"],
  ["МУП «ГрязьИЛужи ЖКХ»", "MUE «Mud & Puddles Utilities»", "«泥泞水洼市政»企业", "Empresa «BarroYCharcos»", "Betrieb «Schlamm & Pfützen»", "«ÇamurVeSuBirikintisi» İşl.", "Empresa «LamaEPoças»", "مؤسسة «الطين والبرك»"],
  ["Трест «БульдозерБезТормозов»", "Trust «Brakeless Bulldozer»", "«无刹车推土机»托拉斯", "Consorcio «BuldócerSinFrenos»", "Trust «BulldozerOhneBremsen»", "«FrensizBuldozer» Tröstü", "Trust «TratorSemFreio»", "مؤسسة «الجرافة بلا مكابح»"],
  ["Госзаказ: ГлавАгроПромСнаб", "State Order: MainAgroSupply", "国家订单：主农业物资供应局", "Pedido Estatal: AgroSuministro", "Staatsauftrag: HauptAgrarBau", "Devlet Siparişi: AnaTarım", "Pedido Estatal: AgroSuprimento", "طلب حكومي: التوريد الزراعي"],
  ["ПМК «ПеньКолодаЛесоповал»", "MC «Stump & Log Logging»", "«树桩原木伐木»机械化队", "Brigada «TocónYTronco»", "Kolonne «Stumpf & Klotz»", "«KütükVeTomruk Kesim» Ekibi", "Equipe «TocoETronco»", "فريق «قطع الأخشاب»"],
  ["Госзаказ: СеверМерзлотаТранс", "State Order: NorthPermafrostTrans", "国家订单：北方永冻土运输局", "Pedido Estatal: TransPermafrost", "Staatsauftrag: NordPermafrost", "Devlet Siparişi: KuzeyDonmuş", "Pedido Estatal: TransPermafrost", "طلب حكومي: نقل الشمال المتجمد"],
  ["Концерн «БолотоходНеТонет»", "Concern «Unsinkable SwampCrawler»", "«永不沉没沼泽车»康采恩", "Consorcio «PantanoInundible»", "Konzern «SumpfgleiterSinktNicht»", "«BatmazBataklıkAracı» Grubu", "Grupo «PântanoInafundável»", "مجموعة «عربة المستنقعات»"],
  ["Госзаказ: ГлавТундраНефтеГазСтрой", "State Order: TundraOilGasBuild", "国家订单：苔原油气建设总局", "Pedido Estatal: TundraGasYOleo", "Staatsauftrag: TundraÖlGasBau", "Devlet Siparişi: TundraPetrolGaz", "Pedido Estatal: TundraÓleoGás", "طلب حكومي: إنشاءات النفط والغاز"],
  ["Госзаказ: АрктикРудаКарьерПром", "State Order: ArcticOreQuarry", "国家订单：北极矿石采掘工业局", "Pedido Estatal: MineríaÁrtica", "Staatsauftrag: ArktisErzBau", "Devlet Siparişi: ArktikMaden", "Pedido Estatal: MineraçãoÁrtica", "طلب حكومي: محاجر القطب الشمالي"],
  ["Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.", "Complete 3 daily Ministry tasks to open the Director's Bonus Safe.", "完成3项工贸部每日任务以开启厂长奖金保险箱。", "Completa 3 tareas diarias del Ministerio para abrir la caja fuerte.", "Schließe 3 tägliche Ministeriumsaufgaben ab, um den Safe zu öffnen.", "Müdür prim kasasını açmak için 3 günlük Bakanlık görevini tamamla.", "Conclua 3 tarefas diárias do Ministério para abrir o cofre.", "أكمل 3 مهام يومية للوزارة لفتح خزنة المدير."],
  ["Пройти ОТК без единого брака", "Pass QC with zero defects", "零故障通过质检", "Superar CC sin defectos", "QS ohne Defekte bestehen", "Sıfır hatayla KK'yı geç", "Passar no CQ sem defeitos", "اجتياز الجودة بدون أي عيب"],
  ["Выпустить тракторы на линии", "Produce tractors on assembly lines", "在产线上生产拖拉机", "Producir tractores en las líneas", "Traktoren auf den Linien fertigen", "Hatlarda traktör üret", "Produzir tratores nas linhas", "إنتاج جرارات على الخطوط"],
  ["Провести техобслуживание линии", "Perform line maintenance", "执行产线技术保养", "Realizar mantenimiento de línea", "Linienwartung durchführen", "Hat bakımı yap", "Realizar manutenção da linha", "إجراء صيانة للخط"],
  ["Премия Министерства", "Ministry Bonus", "工贸部奖金", "Bono del Ministerio", "Ministeriumsprämie", "Bakanlık Primi", "Bônus do Ministério", "مكافأة الوزارة"],
  ["Сейф дня:", "Daily Safe:", "每日保险箱：", "Caja fuerte diaria:", "Tagessafe:", "Günlük Kasa:", "Cofre do dia:", "خزنة اليوم:"],
  ["В работе", "In Progress", "进行中", "En curso", "In Arbeit", "Devam Ediyor", "Em andamento", "قيد التنفيذ"],
  ["Закрыто", "Locked", "未解锁", "Cerrado", "Gesperrt", "Kilitli", "Fechado", "مغلق"],
  ["Награда:", "Reward:", "奖励：", "Recompensa:", "Belohnung:", "Ödül:", "Recompensa:", "المكافأة:"],

  // --- 7. Профиль, табель, лидерборд, достижения, облако и настройки ---
  ["Личное дело директора СВТЗ", "SVTZ Director Dossier", "СВТЗ厂长档案", "Expediente del Director de SVTZ", "Personalakte des Werksleiters SVTZ", "SVTZ Müdürü Dosyası", "Dossiê do Diretor da SVTZ", "ملف مدير SVTZ"],
  ["👤 Профиль", "👤 Profile", "👤 个人资料", "👤 Perfil", "👤 Profil", "👤 Profil", "👤 Perfil", "👤 الملف الشخصي"],
  ["📅 Табель 30 дн.", "📅 30-Day Roster", "📅 30天考勤表", "📅 Registro 30 días", "📅 30-Tage-Dienstplan", "📅 30 Günlük Çizelge", "📅 Ponto 30 dias", "📅 سجل 30 يوماً"],
  ["🏆 Лидеры", "🏆 Leaderboard", "🏆 排行榜", "🏆 Líderes", "🏆 Bestenliste", "🏆 Liderler", "🏆 Líderes", "🏆 المتصدرون"],
  ["📊 Статистика", "📊 Statistics", "📊 数据统计", "📊 Estadísticas", "📊 Statistik", "📊 İstatistikler", "📊 Estatísticas", "📊 الإحصائيات"],
  ["🎖️ Достижения", "🎖️ Achievements", "🎖️ 成就", "🎖️ Logros", "🎖️ Erfolge", "🎖️ Başarımlar", "🎖️ Conquistas", "🎖️ الإنجازات"],
  ["Повышение уровня!", "Level Up!", "等级提升！", "¡Subida de nivel!", "Stufenaufstieg!", "Seviye Atlandı!", "Subiu de Nível!", "ترقية المستوى!"],
  ["Директор тракторного завода", "Tractor Plant Director", "拖拉机厂厂长", "Director de la Planta de Tractores", "Direktor des Traktorenwerks", "Traktör Fabrikası Müdürü", "Diretor da Fábrica de Tratores", "مدير مصنع الجرارات"],
  ["Выбор языка / Language", "Choose Language", "选择语言 / Language", "Elegir idioma", "Sprache wählen", "Dil Seçin", "Escolher idioma", "اختر اللغة"],
  ["Прогресс:", "Progress:", "进度：", "Progreso:", "Fortschritt:", "İlerleme:", "Progresso:", "التقدم:"],
  ["Ветеран:", "Veteran:", "老兵加成：", "Veterano:", "Veteran:", "Kıdem:", "Veterano:", "الخبرة:"],
  ["Табель:", "Roster:", "考勤加成：", "Registro:", "Dienstplan:", "Çizelge:", "Ponto:", "السجل:"],
  ["Позывной и портрет для онлайн-рейтинга:", "Callsign & portrait for online leaderboard:", "在线排行榜代号与头像：", "Distintivo y retrato para clasificación:", "Rufzeichen & Porträt für Online-Rangliste:", "Çevrimiçi sıralama için lakap ve portre:", "Codinome e retrato para ranking:", "اللقب والصورة للتصنيف عبر الإنترنت:"],
  ["Опыт директора:", "Director XP:", "厂长经验：", "XP de director:", "Werksleiter-EP:", "Müdür XP:", "XP de diretor:", "خبرة المدير:"],
  ["Изменить девиз завода", "Change Factory Motto", "更改工厂口号", "Cambiar lema de fábrica", "Werksmotto ändern", "Fabrika Sloganını Değiştir", "Alterar lema da fábrica", "تغيير شعار المصنع"],
  ["Главное — покрасить в красный, тогда точно поедет!", "The main thing is to paint it red, then it will definitely run!", "只要刷成红色，就一定能开动！", "¡Lo importante es pintarlo de rojo, así seguro que arranca!", "Hauptsache rot lackieren, dann fährt er garantiert!", "Önemli olan kırmızıya boyamak, o zaman kesin çalışır!", "O importante é pintar de vermelho, aí com certeza anda!", "الأهم هو طلاؤه بالأحمر، عندها سيعمل بالتأكيد!"],
  ["Конвейерный гигант", "Assembly Giant", "流水线巨头", "Gigante de la cadena", "Fließband-Gigant", "Montaj Devi", "Gigante da linha", "عملاق خط التجميع"],
  ["Собрано тракторов на линиях завода", "Tractors assembled on factory lines", "工厂产线累计装配拖拉机数量", "Tractores ensamblados en las líneas", "Auf den Werkslinien montierte Traktoren", "Fabrika hatlarında monte edilen traktörler", "Tratores montados nas linhas da fábrica", "الجرارات المجمعة على خطوط المصنع"],
  ["Знак качества СВТЗ", "SVTZ Quality Mark", "СВТЗ质量标志", "Sello de calidad SVTZ", "SVTZ-Qualitätssiegel", "SVTZ Kalite İşareti", "Selo de qualidade SVTZ", "علامة الجودة SVTZ"],
  ["Пройдено проверок ОТК без единого брака", "QC inspections passed with zero defects", "无任何故障通过质检的次数", "Inspecciones de CC superadas sin defectos", "QS-Prüfungen ohne jeden Defekt bestanden", "Sıfır hatayla geçilen KK kontrolleri", "Inspeções de CQ aprovadas sem defeitos", "فحوصات الجودة المجتازة بدون أي عيب"],
  ["Мастер спецоснастки", "Special Equipment Master", "特种装备大师", "Maestro de equipamiento", "Spezialausrüstungs-Meister", "Özel Donanım Ustası", "Mestre de equipamentos", "خبير المعدات الخاصة"],
  ["Дооснащено спецтехники навесным оборудованием", "Special machinery retrofitted with attachments", "完成加装悬挂设备的特种机械数量", "Maquinaria equipada con implementos", "Mit Anbaugeräten umgerüstete Spezialtechnik", "Ekipmanla donatılan özel makineler", "Máquinas equipadas com implementos", "الآليات الخاصة المجهزة بالمعدات"],
  ["Надёжный поставщик", "Reliable Supplier", "可靠供应商", "Proveedor fiable", "Zuverlässiger Lieferant", "Güvenilir Tedarikçi", "Fornecedor confiável", "مورد موثوق"],
  ["Выполнено коммерческих и госконтрактов", "Commercial and state contracts completed", "完成的商业与国家合同数量", "Contratos comerciales y estatales completados", "Abgeschlossene Handels- und Staatsverträge", "Tamamlanan ticari ve devlet sözleşmeleri", "Contratos comerciais e estatais concluídos", "العقود التجارية والحكومية المنجزة"],
  ["Промышленный магнат", "Industrial Tycoon", "工业大亨", "Magnate industrial", "Industriemagnat", "Sanayi Kralı", "Magnata industrial", "قطب الصناعة"],
  ["Суммарная выручка от продаж и контрактов", "Total revenue from sales and contracts", "销售与合同累计总收入", "Ingresos totales por ventas y contratos", "Gesamterlös aus Verkäufen und Verträgen", "Satış ve sözleşmelerden toplam gelir", "Receita total de vendas e contratos", "إجمالي الإيرادات من المبيعات والعقود"],
  ["Открытый завод", "Open Factory", "开放工厂", "Fábrica abierta", "Offenes Werk", "Açık Fabrika", "Fábrica aberta", "المصنع المفتوح"],
  ["Заработано на экскурсиях и сервисном центре", "Earned from excursions and service center", "通过参观团与服务中心赚取的收入", "Ganado en excursiones y centro de servicio", "Verdient durch Führungen und Servicezentrum", "Geziler ve servis merkezinden kazanılan", "Ganho em excursões e centro de serviço", "الأرباح من الجولات ومركز الخدمة"],
  ["Ваша лига:", "Your League:", "当前联赛：", "Tu liga:", "Deine Liga:", "Liginiz:", "Sua liga:", "دوريك:"],
  ["Чугунный гигант", "Cast-Iron Giant", "铸铁巨头", "Gigante de Hierro", "Gusseisen-Gigant", "Dökme Demir Devi", "Gigante de Ferro", "عملاق الحديد الزهر"],
  ["До конца пятилетки:", "Five-Year Plan ends in:", "五年计划剩余：", "Fin del plan quinquenal:", "Fünfjahresplan endet in:", "Beş yıllık plan bitişi:", "Fim do plano quinquenal:", "نهاية الخطة الخمسية:"],
  ["Онлайн-рейтинг", "Online Ranking", "在线排行榜", "Clasificación online", "Online-Rangliste", "Çevrimiçi Sıralama", "Ranking online", "التصنيف عبر الإنترنت"],
  ["Пятилетка (7 дн.)", "5-Year Plan (7d)", "五年计划 (7天)", "Plan 5 años (7d)", "5-Jahres-Plan (7T)", "5 Yıllık Plan (7g)", "Plano 5 anos (7d)", "خطة 5 سنوات (7 أيام)"],
  ["Зал Славы", "Hall of Fame", "名人堂", "Salón de la Fama", "Ruhmeshalle", "Onur Listesi", "Hall da Fama", "قاعة المشاهير"],
  ["Моя лига", "My League", "我的联赛", "Mi liga", "Meine Liga", "Benim Ligim", "Minha liga", "دوري الخاص"],
  ["Все лиги", "All Leagues", "全部联赛", "Todas las ligas", "Alle Ligen", "Tüm Ligler", "Todas as ligas", "جميع الدوريات"],
  ["Индекс", "Index", "综合指数", "Índice", "Index", "Endeks", "Índice", "المؤشر"],
  ["Уровень", "Level", "等级", "Nivel", "Stufe", "Seviye", "Nível", "المستوى"],
  ["Выпуск", "Output", "产量", "Producción", "Ausstoß", "Üretim", "Produção", "الإنتاج"],
  ["Прибыль", "Profit", "利润", "Beneficio", "Gewinn", "Kâr", "Lucro", "الربح"],
  ["(Вы)", "(You)", "(你)", "(Tú)", "(Du)", "(Siz)", "(Você)", "(أنت)"],
  ["Выпущено машин", "Units Built", "已生产车辆", "Unidades fabricadas", "Gebaute Maschinen", "Üretilen araçlar", "Unidades fabricadas", "الآليات المنتجة"],
  ["Продано / сдано", "Sold / Delivered", "已售出/交付", "Vendidas / entregadas", "Verkauft / geliefert", "Satılan / teslim edilen", "Vendidas / entregues", "المباعة / المسلمة"],
  ["Дооснащено спецтехники", "Retrofitted Units", "已改装特种车", "Unidades equipadas", "Umgerüstete Technik", "Donatılan özel araçlar", "Unidades equipadas", "الآليات المجهزة"],
  ["Контрактов закрыто", "Contracts Completed", "已完成合同", "Contratos cerrados", "Abgeschlossene Verträge", "Tamamlanan sözleşmeler", "Contratos concluídos", "العقود المنجزة"],
  ["Выручка от продаж", "Sales Revenue", "销售收入", "Ingresos por ventas", "Verkaufserlös", "Satış geliri", "Receita de vendas", "إيرادات المبيعات"],
  ["Доход Income", "Passive Income", "被动收入", "Ingresos pasivos", "Passives Einkommen", "Pasif gelir", "Receita passiva", "الدخل السلبي"],
  ["Затраты завода", "Plant Expenses", "工厂支出", "Gastos de planta", "Werksausgaben", "Fabrika giderleri", "Despesas da fábrica", "نفقات المصنع"],
  ["Чистая прибыль", "Net Profit", "净利润", "Beneficio neto", "Reingewinn", "Net kâr", "Lucro líquido", "صافي الربح"],
  ["Проверок ОТК", "QC Inspections", "质检次数", "Inspecciones de CC", "QS-Prüfungen", "KK kontrolleri", "Inspeções de CQ", "فحوصات الجودة"],
  ["Сборка без брака", "Defect-Free Rate", "无故障装配率", "Montaje sin defectos", "Fehlerfreie Montage", "Hatasız montaj", "Montagem sem defeitos", "تجميع بدون عيوب"],
  ["Устранено поломок", "Defects Repaired", "已排除故障", "Averías reparadas", "Behobene Defekte", "Giderilen arızalar", "Defeitos reparados", "الأعطال المصلحة"],
  ["Проведено ТО", "Maintenance Done", "已完成保养", "Mantenimientos hechos", "Wartungen durchgeführt", "Yapılan bakımlar", "Manutenções feitas", "الصيانات المنجزة"],
  ["Юбилейные смены (7, 14, 21, 28, 30 дн.) дают", "Milestone shifts (7, 14, 21, 28, 30d) grant", "里程碑班次（7、14、21、28、30天）奖励", "Turnos hito (7, 14, 21, 28, 30d) dan", "Jubiläumsschichten (7, 14, 21, 28, 30T) geben", "Dönüm noktası vardiyaları (7, 14, 21, 28, 30g) verir:", "Turnos marco (7, 14, 21, 28, 30d) dão", "المناوبات المميزة (7، 14، 21، 28، 30 يوماً) تمنح"],
  ["навсегда!", "forever!", "永久有效！", "para siempre!", "für immer!", "kalıcı olarak!", "para sempre!", "للأبد!"],
  ["Табель посещаемости директора", "Director Attendance Roster", "厂长考勤表", "Registro de asistencia del director", "Anwesenheitsliste des Werksleiters", "Müdür Devam Çizelgesi", "Folha de ponto do diretor", "سجل حضور المدير"],
  ["Постоянный бонус передовика к выручке:", "Permanent top-worker revenue bonus:", "模范员工永久收入加成：", "Bono permanente de ingresos:", "Dauerhafter Bestarbeiter-Erlösbonus:", "Kalıcı üstün başarı gelir bonusu:", "Bônus permanente de receita:", "مكافأة دائمة للإيرادات:"],
  ["Поставьте отметку в табеле, чтобы забрать награду", "Sign the roster to claim your reward", "在考勤表上签到以领取奖励", "Firma el registro para recoger tu recompensa", "Unterschreibe die Liste, um die Belohnung abzuholen", "Ödülünü almak için çizelgeyi imzala", "Assine o ponto para coletar a recompensa", "وقّع في السجل لاستلام مكافأتك"],
  ["Расписаться", "Sign In", "签到", "Firmar", "Unterschreiben", "İmzala", "Assinar", "توقيع"],
  ["Беспл. ТО", "Free Maint.", "免费保养", "Mant. gratis", "Gratis-Wartung", "Ücretsiz Bakım", "Manut. grátis", "صيانة مجانية"],
  ["2 Модуля", "2 Modules", "2个模块", "2 Módulos", "2 Module", "2 Modül", "2 Módulos", "وحدتان"],
  ["Комплект", "Full Kit", "整套零件", "Kit completo", "Komplettsatz", "Tam Set", "Kit completo", "طقم كامل"],
  ["Смена №", "Shift #", "班次 #", "Turno #", "Schicht #", "Vardiya #", "Turno #", "مناوبة #"],
  ["Д.", "D.", "第", "D.", "T.", "G.", "D.", "ي."],
  ["Настройки цеха", "Workshop Settings", "车间设置", "Ajustes del taller", "Werkstatteinstellungen", "Atölye Ayarları", "Configurações da Oficina", "إعدادات الورشة"],
  ["Облачное сохранение и перенос прогресса", "Cloud Save & Progress Transfer", "云存档与进度转移", "Guardado en la nube y transferencia", "Cloud-Speicher & Fortschrittstransfer", "Bulut Kaydı ve İlerleme Aktarımı", "Salvamento na nuvem e transferência", "الحفظ السحابي ونقل التقدم"],
  ["Вход без пароля по письму на почту", "Passwordless email login", "通过电子邮件免密登录", "Inicio sin contraseña por correo", "Passwortlose Anmeldung per E-Mail", "E-posta ile şifresiz giriş", "Login sem senha por e-mail", "تسجيل دخول بدون كلمة مرور عبر البريد"],
  ["Войти", "Sign In", "登录", "Entrar", "Anmelden", "Giriş Yap", "Entrar", "دخول"],
  ["Сохранить", "Save", "保存", "Guardar", "Speichern", "Kaydet", "Salvar", "حفظ"],
  ["Сохранённая игра загружена.", "Saved game loaded.", "已加载存档。", "Partida guardada cargada.", "Gespeichertes Spiel geladen.", "Kayıtlı oyun yüklendi.", "Jogo salvo carregado.", "تم تحميل اللعبة المحفوظة."],
  ["Премия фонда развития:", "Development Fund Bonus:", "发展基金奖金：", "Bono del fondo de desarrollo:", "Entwicklungsfonds-Prämie:", "Geliştirme Fonu Primi:", "Bônus do Fundo de Desenvolvimento:", "مكافأة صندوق التطوير:"],
  ["На склад деталей:", "To Parts Warehouse:", "入库零件：", "Al almacén de piezas:", "Ins Teilelager:", "Parça Deposuna:", "Para o Estoque de Peças:", "إلى مستودع القطع:"],
  ["Экскурсия завершена:", "Factory tour completed:", "工厂参观结束：", "Visita guiada completada:", "Werksführung abgeschlossen:", "Fabrika turu tamamlandı:", "Excursão concluída:", "انتهت جولة المصنع:"],
  ["📋 Что нового (журнал обновлений)", "📋 What's New (Changelog)", "📋 更新日志", "📋 Novedades (registro)", "📋 Neuigkeiten (Changelog)", "📋 Yenilikler (güncellemeler)", "📋 Novidades (atualizações)", "📋 ما الجديد (سجل التحديثات)"],
  ["🔊 Звук цеха: ВКЛЮЧЁН", "🔊 Workshop Sound: ON", "🔊 车间音效：开启", "🔊 Sonido del taller: SÍ", "🔊 Werkstattsound: AN", "🔊 Atölye Sesi: AÇIK", "🔊 Som da oficina: LIGADO", "🔊 صوت الورشة: مفعّل"],
  ["🎵 Мелодия цеха: ВКЛЮЧЕНА", "🎵 Workshop Music: ON", "🎵 车间音乐：开启", "🎵 Música del taller: SÍ", "🎵 Werkstattmusik: AN", "🎵 Atölye Müziği: AÇIK", "🎵 Música da oficina: LIGADA", "🎵 موسيقى الورشة: مفعّلة"],
  ["🎓 Пропустить обучение", "🎓 Skip Tutorial", "🎓 跳过教程", "🎓 Saltar tutorial", "🎓 Tutorial überspringen", "🎓 Eğitimi atla", "🎓 Pular tutorial", "🎓 تخطي التعليمات"],
  ["🔄 Обновить игру (сброс кэша)", "🔄 Update Game (Clear Cache)", "🔄 刷新游戏（清除缓存）", "🔄 Actualizar juego (limpiar caché)", "🔄 Spiel aktualisieren (Cache leeren)", "🔄 Oyunu güncelle (önbelleği temizle)", "🔄 Atualizar jogo (limpar cache)", "🔄 تحديث اللعبة (مسح التخزين المؤقت)"],
  ["🔄 Начать игру заново", "🔄 Restart Game", "🔄 重新开始游戏", "🔄 Reiniciar juego", "🔄 Spiel neu starten", "🔄 Oyunu yeniden başlat", "🔄 Reiniciar jogo", "🔄 إعادة بدء اللعبة"],
  ["Журнал обновлений СВТЗ", "SVTZ Changelog", "СВТЗ更新日志", "Registro de cambios SVTZ", "SVTZ Änderungsprotokoll", "SVTZ Güncelleme Günlüğü", "Registro de atualizações SVTZ", "سجل تحديثات SVTZ"],
  ["АКТУАЛЬНАЯ", "CURRENT", "当前版本", "ACTUAL", "AKTUELL", "GÜNCEL", "ATUAL", "الحالي"],
  ["АРХИВ", "ARCHIVE", "归档", "ARCHIVO", "ARCHIV", "ARŞİV", "ARQUIVO", "الأرشيف"],
  ["Дата выпуска:", "Release Date:", "发布日期：", "Fecha de lanzamiento:", "Veröffentlichungsdatum:", "Yayın tarihi:", "Data de lançamento:", "تاريخ الإصدار:"],
  ["Отлично, в цех!", "Great, Into the Shop!", "太棒了，进入车间！", "¡Genial, al taller!", "Super, in die Werkstatt!", "Harika, atölyeye!", "Ótimo, para a oficina!", "ممتاز، إلى الورشة!"],
  // --- 8. Дополнительные фразы, статусы ОТК, слесаря и НИОКР ---
  ["Базовый колёсный работяга", "Basic Wheeled Workhorse", "基础轮式拖拉机", "Tractor básico de ruedas", "Basis-Radtraktor", "Temel Tekerlekli İşçi", "Trator básico de rodas", "جرار بعجلات أساسي"],
  ["Усиленный промышленный тягач", "Heavy-Duty Industrial Tractor", "加强型工业牵引车", "Tractor industrial reforzado", "Verstärkter Industrieschlepper", "Güçlendirilmiş Sanayi Çekicisi", "Trator industrial reforçado", "جرار صناعي معزز"],
  ["Тяжёлый равноколёсный лесовоз", "Heavy Equal-Wheel Forestry Tractor", "重型等轮式集材机", "Tractor forestal pesado", "Schwerer Forstschlepper", "Ağır Orman Tomruk Traktörü", "Trator florestal pesado", "جرار غابات ثقيل"],
  ["Гусеничный покоритель болот", "Tracked Swamp Conqueror", "履带式沼泽征服者", "Conquistador de pantanos con orugas", "Raupen-Sumpfbezwinger", "Paletli Bataklık Fatihi", "Conquistador de pântanos de esteira", "قاهر المستنقعات المجنزر"],
  ["Сверхтяжёлый карьерный гигант 6×6", "Super-Heavy 6×6 Quarry Giant", "6×6超重型矿山巨无霸", "Gigante minero superpesado 6×6", "Superschwerer 6×6-Steinbruchgigant", "Süper Ağır 6×6 Maden Devi", "Gigante de mineração superpesado 6×6", "عملاق المحاجر فائق الثقل 6×6"],
  ["Перейти", "Switch", "切换", "Ir", "Wechseln", "Geç", "Ir", "انتقال"],
  ["Активен", "Active", "当前产线", "Activo", "Aktiv", "Aktif", "Ativo", "نشط"],
  ["Забрать", "Claim", "领取", "Recoger", "Abholen", "Al", "Coletar", "استلام"],
  ["Закрыть контракты на бирже", "Complete contracts on the exchange", "在交易所完成合同", "Completar contratos en la bolsa", "Verträge an der Börse abschließen", "Borsada sözleşmeleri tamamla", "Concluir contratos na bolsa", "إتمام العقود في البورصة"],
  ["Продать или сдать технику", "Sell or deliver machinery", "出售或交付拖拉机", "Vender o entregar maquinaria", "Maschinen verkaufen oder liefern", "Araçları sat veya teslim et", "Vender ou entregar máquinas", "بيع أو تسليم الآليات"],
  ["Платформа испытаний и ОТК", "Test Platform & QC", "测试平台与质检", "Plataforma de pruebas y CC", "Prüfstand & QS", "Test Platformu ve KK", "Plataforma de testes e CQ", "منصة اختبار الجودة"],
  ["ОТК: обнаружен брак", "QC: defect detected", "质检：发现故障", "CC: defecto detectado", "QS: Defekt erkannt", "KK: arıza tespit edildi", "CQ: defeito detectado", "الجودة: تم اكتشاف عيب"],
  ["Отправить рабочего на ремонт", "Send worker to repair", "派遣工人进行维修", "Enviar trabajador a reparar", "Arbeiter zur Reparatur schicken", "İşçiyi onarıma gönder", "Enviar trabalhador para reparo", "إرسال عامل للإصلاح"],
  ["Дефект:", "Defect:", "故障：", "Defecto:", "Defekt:", "Arıza:", "Defeito:", "العيب:"],
  ["Стенд:", "Bench:", "测试台：", "Banco:", "Prüfstand:", "Tezgah:", "Bancada:", "المنصة:"],
  ["ОТК:", "QC:", "质检：", "CC:", "QS:", "KK:", "CQ:", "الجودة:"],
  ["Перекос каркаса кабины", "Cabin frame misalignment", "驾驶室框架变形", "Desalineación del bastidor", "Kabinenrahmen-Verzug", "Kabin iskeleti kayması", "Desalinhamento da cabine", "انحراف هيكل الكابينة"],
  ["Утечка масла в силовой установке", "Powertrain oil leak", "动力总成漏油", "Fuga de aceite en motor", "Ölleck im Antriebsstrang", "Güç ünitesinde yağ kaçağı", "Vazamento de óleo no motor", "تسرب زيت في وحدة الطاقة"],
  ["Негерметичность контура охлаждения", "Cooling circuit leak", "冷却回路泄漏", "Fuga en circuito de refrigeración", "Kühlkreislauf undicht", "Soğutma devresi sızıntısı", "Vazamento no arrefecimento", "تسرب في دائرة التبريد"],
  ["Ослабление виброопор кабины", "Loose cabin vibro-mounts", "驾驶室减震支座松动", "Soportes de cabina flojos", "Lockere Kabinenlager", "Gevşek kabin takozları", "Coxins da cabine soltos", "ارتخاء حوامل الكابينة"],
  ["Люфт ступицы / натяжения хода", "Hub play / track tension issue", "轮毂松动/履带张紧异常", "Holgura de buje / tensión", "Radnabenspiel / Kettenspannung", "Poyra boşluğu / palet gerginliği", "Folga no cubo / tensão da esteira", "ارتخاء المحور / شد الجنزير"],
  ["Слесарь", "Fitter", "钳工", "Mecánico", "Schlosser", "Usta", "Mecânico", "فني"],
  ["Брак:", "Defect rate:", "故障率：", "Defectos:", "Defektrate:", "Hata oranı:", "Defeitos:", "نسبة العيوب:"],
  ["Сборок:", "Assembled:", "装配数：", "Montajes:", "Montagen:", "Montaj:", "Montagens:", "التجميعات:"],
  ["Ручной ключ", "Hand Wrench", "手动扳手", "Llave manual", "Handschlüssel", "El Anahtarı", "Chave manual", "مفتاح يدوي"],
  ["Пневмогайковёрт", "Pneumatic Wrench", "气动扳手", "Llave neumática", "Druckluftschrauber", "Havalı Somun Sıkıcı", "Chave pneumática", "مفتاح هوائي"],
  ["Электростенд", "Electric Bench", "电动装配台", "Banco eléctrico", "Elektrostand", "Elektrikli Tezgah", "Bancada elétrica", "منصة كهربائية"],
  ["Робот-манипулятор", "Robotic Arm", "机械臂", "Brazo robótico", "Roboterarm", "Robot Kol", "Braço robótico", "ذراع آلية"],
  ["Кирзовые ботинки", "Tarpaulin Boots", "帆布工靴", "Botas de lona", "Segeltuchstiefel", "Branda Çizme", "Botas de lona", "أحذية قماشية"],
  ["Рабочие полуботинки", "Work Shoes", "劳保低帮鞋", "Zapatos de trabajo", "Arbeitshalbschuhe", "İş Ayakkabısı", "Sapatos de trabalho", "أحذية عمل"],
  ["Облегчённые кроссы", "Lightweight Sneakers", "轻便运动鞋", "Zapatillas ligeras", "Leichte Sneaker", "Hafif Spor Ayakkabı", "Tênis leves", "أحذية خفيفة"],
  ["Спецобувь с аморт.", "Cushioned Safety Boots", "减震特种工靴", "Botas con amortiguación", "Gedämpfte Spezialschuhe", "Amortisörlü Özel Bot", "Botas com amortecimento", "أحذية أمان ممتصة للصدمات"],
  ["Усиленные подшипники конвейера", "Reinforced Conveyor Bearings", "加强型传送带轴承", "Rodamientos reforzados", "Verstärkte Förderlager", "Güçlendirilmiş Konveyör Rulmanları", "Rolamentos reforçados", "محامل ناقل معززة"],
  ["Представительство в Минпромторге", "Ministry of Industry Office", "工贸部代表处", "Oficina en el Ministerio", "Vertretung im Ministerium", "Sanayi Bakanlığı Temsilciliği", "Escritório no Ministério", "مكتب تمثيل في الوزارة"],
  ["Лазерный стенд диагностики ОТК", "Laser QC Diagnostic Bench", "激光质检诊断台", "Banco láser de diagnóstico CC", "Laser-QS-Diagnosestand", "Lazer KK Teşhis Tezgahı", "Bancada a laser de diagnóstico CQ", "منصة تشخيص الجودة بالليزر"]
];
const I18N_PATTERNS = [
  [/Тележка\s*#(\d+)\s*вернулась в отстойник\./g, { en: "Trolley #$1 returned to depot.", zh: "#$1号轨道车已返回车库。", es: "Carro #$1 regresó al depósito.", de: "Wagen #$1 ins Depot zurückgekehrt.", tr: "Vagon #$1 depoya döndü.", pt: "Carro #$1 retornou ao depósito.", ar: "عادت العربة #$1 إلى المستودع." }],
  [/Пост\s*(\d+):\s*готово к ремонту\s*\(откройте ОТК\)/g, { en: "Post $1: ready for repair (open QC)", zh: "$1号工位：可进行维修（请打开质检）", es: "Puesto $1: listo para reparar (abre CC)", de: "Station $1: bereit zur Reparatur (QS öffnen)", tr: "İstasyon $1: onarıma hazır (KK'yı açın)", pt: "Posto $1: pronto para reparo (abra CQ)", ar: "المحطة $1: جاهز للإصلاح (افتح الجودة)" }],
  [/Награда за\s*(\d+)\s*уровень/g, { en: "Reward for Level $1", zh: "$1 级奖励", es: "Recompensa nivel $1", de: "Belohnung Stufe $1", tr: "$1. Seviye Ödülü", pt: "Recompensa nível $1", ar: "مكافأة المستوى $1" }],
  [/\((\d+\/\d+)\s*сегодня\)/g, { en: "($1 today)", zh: "(今日 $1)", es: "($1 hoy)", de: "($1 heute)", tr: "(bugün $1)", pt: "($1 hoje)", ar: "($1 اليوم)" }],
  [/\((\d+\/\d+)\s*выполнено\)/g, { en: "($1 completed)", zh: "(已完成 $1)", es: "($1 completadas)", de: "($1 abgeschlossen)", tr: "($1 tamamlandı)", pt: "($1 concluídas)", ar: "($1 مكتملة)" }],
  [/\((\d+\/\d+)\s*смен\)/g, { en: "($1 shifts)", zh: "($1 班次)", es: "($1 turnos)", de: "($1 Schichten)", tr: "($1 vardiya)", pt: "($1 turnos)", ar: "($1 مناوبات)" }],
  [/ЛИНИЯ\s*№(\d+)/g, { en: "LINE #$1", zh: "第$1产线", es: "LÍNEA #$1", de: "LINIE #$1", tr: "HAT #$1", pt: "LINHA #$1", ar: "الخط #$1" }],
  [/СТАПЕЛЬ\s*№(\d+)/g, { en: "SLIPWAY #$1", zh: "第$1工位台", es: "GRADA #$1", de: "HELLING #$1", tr: "KIZAK #$1", pt: "ESTALEIRO #$1", ar: "المنصة #$1" }],
  [/Повысить до\s*(\d+)\s*р\./g, { en: "Promote to R$1", zh: "晋升至 $1 级工", es: "Ascender a N$1", de: "Auf Rang $1 befördern", tr: "$1. Dereceye Yükselt", pt: "Promover para N$1", ar: "ترقية إلى ر$1" }],
  [/Откроется на\s*(\d+)\s*ур\./g, { en: "Unlocks at lvl $1", zh: "$1 级解锁", es: "Se desbloquea en nv. $1", de: "Ab Stufe $1", tr: "$1. sv. açılır", pt: "Desbloqueia no nv. $1", ar: "يفتح عند مستوى $1" }],
  [/Требуется\s*(\d+)\s*ур\./g, { en: "Requires lvl $1", zh: "需要 $1 级", es: "Requiere nv. $1", de: "Benötigt St. $1", tr: "$1. sv. gerekli", pt: "Requer nv. $1", ar: "يتطلب مستوى $1" }],
  [/\(сейчас\s*(\d+)\s*ур\.\)/g, { en: "(now lvl $1)", zh: "(当前 $1 级)", es: "(ahora nv. $1)", de: "(aktuell St. $1)", tr: "(şu an $1. sv.)", pt: "(agora nv. $1)", ar: "(حالياً مستوى $1)" }],
  [/\(с\s*(\d+)\s*ур\.\)/g, { en: "(from lvl $1)", zh: "($1 级起)", es: "(desde nv. $1)", de: "(ab St. $1)", tr: "($1. sv. itibaren)", pt: "(a partir do nv. $1)", ar: "(من مستوى $1)" }],
  [/\(осталось\s*(\d+)\s*XP\)/g, { en: "($1 XP left)", zh: "(还需 $1 XP)", es: "(quedan $1 XP)", de: "(noch $1 XP)", tr: "($1 XP kaldı)", pt: "(faltam $1 XP)", ar: "(متبقي $1 XP)" }],
  [/\(скл:\s*(\d+)\)/g, { en: "(wh: $1)", zh: "(库存: $1)", es: "(alm: $1)", de: "(Lager: $1)", tr: "(depo: $1)", pt: "(est: $1)", ar: "(مستودع: $1)" }],
  [/(\d+)\/(\d+)\s*дет\./g, { en: "$1/$2 parts", zh: "$1/$2 件", es: "$1/$2 pzs.", de: "$1/$2 Teile", tr: "$1/$2 parça", pt: "$1/$2 pçs.", ar: "$1/$2 قطعة" }],
  [/Новый уровень директора:\s*(\d+)\s*ур\.!/g, { en: "New Director Level: lvl $1!", zh: "厂长新等级：$1 级！", es: "¡Nuevo nivel de director: nv. $1!", de: "Neue Werksleiter-Stufe: St. $1!", tr: "Yeni Müdür Seviyesi: $1. sv.!", pt: "Novo nível de diretor: nv. $1!", ar: "مستوى مدير جديد: مستوى $1!" }],
  [/(\d+(?:\.\d+)?)\/с(?![а-яё])/gi, { en: "$1/s", zh: "$1/秒", es: "$1/s", de: "$1/s", tr: "$1/sn", pt: "$1/s", ar: "$1/ث" }],
  [/(\d+)\s*ур\./g, { en: "$1 lvl", zh: "$1 级", es: "nv. $1", de: "St. $1", tr: "$1 sv.", pt: "nv. $1", ar: "مستوى $1" }],
  [/(\d+)\s*разряд/g, { en: "Rank $1", zh: "$1 级工", es: "Grado $1", de: "Rang $1", tr: "$1. Derece", pt: "Grau $1", ar: "الدرجة $1" }],
  [/(\d+)\s*р\./g, { en: "R$1", zh: "$1级", es: "N$1", de: "R$1", tr: "$1.D", pt: "N$1", ar: "ر$1" }],
  [/(\d+)\s*шт\./g, { en: "$1 pcs", zh: "$1 件", es: "$1 uds.", de: "$1 Stk.", tr: "$1 adet", pt: "$1 un.", ar: "قطعة $1" }],
  [/(\d+)\s*дет\./g, { en: "$1 parts", zh: "$1 件", es: "$1 pzs.", de: "$1 Teile", tr: "$1 parça", pt: "$1 pçs.", ar: "قطعة $1" }],
  [/(\d+)\s*очк\./g, { en: "$1 pts", zh: "$1 分", es: "$1 pts", de: "$1 Pkt.", tr: "$1 puan", pt: "$1 pts", ar: "نقطة $1" }],
  [/(\d+)\s*маш\./g, { en: "$1 units", zh: "$1 辆", es: "$1 uds.", de: "$1 Fzg.", tr: "$1 araç", pt: "$1 un.", ar: "وحدة $1" }],
  [/(\d+)\s*мин/g, { en: "$1 min", zh: "$1 分钟", es: "$1 min", de: "$1 Min.", tr: "$1 dk", pt: "$1 min", ar: "دقيقة $1" }],
  [/(\d+)\s*с(?![а-яё])/gi, { en: "$1 s", zh: "$1 秒", es: "$1 s", de: "$1 s", tr: "$1 sn", pt: "$1 s", ar: "ث $1" }],
  [/(\d+(?:\.\d+)?)\s*ч(?![а-яё])/gi, { en: "$1 h", zh: "$1 小时", es: "$1 h", de: "$1 Std.", tr: "$1 sa", pt: "$1 h", ar: "س $1" }],
  [/ШАГ\s*(\d+)\/(\d+):/g, { en: "STEP $1/$2:", zh: "步骤 $1/$2：", es: "PASO $1/$2:", de: "SCHRITT $1/$2:", tr: "ADIM $1/$2:", pt: "PASSO $1/$2:", ar: "الخطوة $1/$2:" }]
];

const I18N_INDEX = (() => {
  const langs = ["en", "zh", "es", "de", "tr", "pt", "ar"];
  const maps = {};
  langs.forEach(code => { maps[code] = new Map(); });
  for (const row of I18N_DICTIONARY) {
    if (!row[0]) continue;
    langs.forEach((code, idx) => { if (row[idx + 1]) maps[code].set(row[0], row[idx + 1]); });
  }
  const sortedKeys = I18N_DICTIONARY.map(r => r[0]).filter(Boolean).sort((a, b) => b.length - a.length);
  return { maps, sortedKeys, cache: new Map() };
})();

function getGameLanguage() {
  let saved = localStorage.getItem(I18N_STORAGE_KEY);
  if (!saved) {
    const legacy = localStorage.getItem(I18N_LEGACY_STORAGE_KEY);
    if (legacy) { saved = legacy; localStorage.setItem(I18N_STORAGE_KEY, legacy); }
  }
  if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) return saved;
  const nav = (navigator.language || "ru").slice(0, 2).toLowerCase();
  return SUPPORTED_LANGUAGES.some(l => l.code === nav) ? nav : "ru";
}

function translateText(raw) {
  if (!raw || typeof raw !== "string") return raw;
  const lang = getGameLanguage();
  if (lang === "ru") return raw;
  const cacheKey = lang + "\0" + raw;
  if (I18N_INDEX.cache.has(cacheKey)) return I18N_INDEX.cache.get(cacheKey);
  const dict = I18N_INDEX.maps[lang];
  if (!dict) return raw;
  const trimmed = raw.trim();
  let res = dict.has(trimmed) ? raw.replace(trimmed, dict.get(trimmed)) : raw;
  if (!dict.has(trimmed)) {
    for (const k of I18N_INDEX.sortedKeys) {
      if (res.includes(k) && dict.has(k)) res = res.split(k).join(dict.get(k));
    }
    for (const [rx, replMap] of I18N_PATTERNS) {
      if (replMap[lang] && rx.test(res)) res = res.replace(rx, replMap[lang]);
    }
  }
  if (I18N_INDEX.cache.size > 4000) I18N_INDEX.cache.clear();
  I18N_INDEX.cache.set(cacheKey, res);
  return res;
}

function t(key) { return translateText(key); }
function translateNode(root) {
  if (!root || getGameLanguage() === "ru") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const p = node.parentElement;
    if (!p || p.tagName === "SCRIPT" || p.tagName === "STYLE") continue;
    const val = node.nodeValue;
    if (!val || !/[А-Яа-яЁё]/.test(val)) continue;
    if (node._origRu === undefined) node._origRu = val;
    const tr = translateText(node._origRu);
    if (tr !== val) node.nodeValue = tr;
  }
  if (root.querySelectorAll) {
    root.querySelectorAll("[placeholder], [title], [aria-label]").forEach(el => {
      ["placeholder", "title", "aria-label"].forEach(attr => {
        const v = el.getAttribute(attr);
        if (v && /[А-Яа-яЁё]/.test(v)) {
          const origAttr = "data-orig-" + attr;
          if (!el.hasAttribute(origAttr)) el.setAttribute(origAttr, v);
          el.setAttribute(attr, translateText(el.getAttribute(origAttr)));
        }
      });
    });
  }
}

function restoreRussianTree(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    if (node._origRu !== undefined && node.nodeValue !== node._origRu) node.nodeValue = node._origRu;
  }
  if (root.querySelectorAll) {
    root.querySelectorAll("[data-orig-placeholder], [data-orig-title], [data-orig-aria-label]").forEach(el => {
      ["placeholder", "title", "aria-label"].forEach(attr => {
        const origAttr = "data-orig-" + attr;
        if (el.hasAttribute(origAttr)) el.setAttribute(attr, el.getAttribute(origAttr));
      });
    });
  }
}

function renderLanguageModal() {
  const box = document.getElementById("languageListBody");
  if (!box) return;
  const cur = getGameLanguage();
  box.innerHTML = SUPPORTED_LANGUAGES.map(l => {
    const active = l.code === cur;
    return `<button type="button" class="${active ? "" : "secondary-btn"}" data-lang-pick="${l.code}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;font-weight:700;"><span>${l.flag} ${l.label}</span><span>${active ? "✓" : ""}</span></button>`;
  }).join("");
  box.querySelectorAll("[data-lang-pick]").forEach(btn => {
    btn.addEventListener("click", () => {
      applyGameLanguage(btn.getAttribute("data-lang-pick"));
      const modal = document.getElementById("languageModal");
      if (modal) modal.hidden = true;
    });
  });
}

function openLanguageModal() {
  const modal = document.getElementById("languageModal");
  if (!modal) return;
  renderLanguageModal();
  modal.hidden = false;
}

let _isTranslatingMsg = false;
function installMessageTranslator() {
  if (_isTranslatingMsg) return;
  ["setMessage", "showMessage"].forEach(fnName => {
    if (typeof window[fnName] === "function" && !window[fnName]._i18nWrapped) {
      const orig = window[fnName];
      window[fnName] = function(text, ...rest) { return orig.call(this, translateText(text), ...rest); };
      window[fnName]._i18nWrapped = true;
    }
  });
  const msgEl = document.getElementById("message");
  if (msgEl && getGameLanguage() !== "ru" && /[А-Яа-яЁё]/.test(msgEl.textContent)) {
    const tr = translateText(msgEl.textContent);
    if (tr !== msgEl.textContent) { _isTranslatingMsg = true; msgEl.textContent = tr; _isTranslatingMsg = false; }
  }
}

let _i18nObserver = null;
function applyGameLanguage(langCode) {
  const code = SUPPORTED_LANGUAGES.some(l => l.code === langCode) ? langCode : getGameLanguage();
  localStorage.setItem(I18N_STORAGE_KEY, code);
  document.documentElement.lang = code;
  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
  const langBtn = document.getElementById("cycleLanguageBtn");
  if (langBtn) { langBtn._origRu = `🌐 Язык: ${langObj.label}`; langBtn.textContent = `${langObj.flag} ${langObj.label}`; }
  if (code === "ru") restoreRussianTree(document.body);
  else { translateNode(document.body); installMessageTranslator(); }
  if (typeof render === "function") render();
}

window.addEventListener("DOMContentLoaded", () => {
  installMessageTranslator();
  applyGameLanguage(getGameLanguage());
  if (!_i18nObserver && document.body) {
    let scheduled = false;
    _i18nObserver = new MutationObserver((mutations) => {
      installMessageTranslator();
      if (getGameLanguage() === "ru" || scheduled) return;
      const hasAddedNodes = mutations.some(m => m.addedNodes && m.addedNodes.length > 0);
      if (!hasAddedNodes) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; translateNode(document.body); });
    });
    _i18nObserver.observe(document.body, { childList: true, subtree: true });
  }
});

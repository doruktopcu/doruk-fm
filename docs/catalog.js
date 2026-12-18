// Shared facts and bilingual copy for the CV and its search index.
const catalog = {
  "profile": [
    "I’m a Computer Engineering PhD candidate at Hacettepe, working on machine learning for genetic and biomedical data. I’m also a software engineer with four years across development, QA leadership, Scrum and evaluating LLM features in production. I studied mathematics first.",
    "Hacettepe’de bilgisayar mühendisliği doktorası yapıyor, genetik ve biyomedikal veriler için makine öğrenmesi üzerine çalışıyorum. Aynı zamanda yazılım mühendisiyim. Dört yıldır geliştirme, QA liderliği, Scrum ve canlı ortamdaki LLM özelliklerinin değerlendirilmesi üzerine çalışıyorum. İlk bölümüm matematikti."
  ],
  "work": [
    {
      "when": [
        "Jun 2026 – Present",
        "Haz 2026 – Devam ediyor"
      ],
      "title": [
        "Software Engineer (QA & Scrum Master)",
        "Yazılım Mühendisi (QA ve Scrum Master)"
      ],
      "org": [
        "Flatiron Software · Full-time",
        "Flatiron Software · Tam zamanlı"
      ],
      "url": "https://flatiron.software/",
      "text": [
        [
          "I work on a delivery project for a UK client, in a team of 6 developers, 2 QAs and 1 product manager.",
          "I’m the main quality contact for up to 10 product owners on the client side. I turn ambiguous requests into testable specifications, support them through UAT and triage reported issues by impact. I use AI-assisted testing along the way.",
          "I run stand-ups, planning and retros, and report end-of-sprint metrics and delivery risk. When urgency changes, I re-prioritise with the client. I’m also contributing to the rollout of automated testing across the team’s QA process, which is still in progress."
        ],
        [
          "Birleşik Krallık’taki bir müşterinin projesinde, 6 geliştirici, 2 QA ve 1 ürün yöneticisinden oluşan bir ekipte çalışıyorum.",
          "Müşteri tarafındaki en fazla 10 ürün sahibinin kalite konusundaki ana muhatabıyım. Belirsiz talepleri test edilebilir gereksinimlere dönüştürüyor, kullanıcı kabul testlerinde (UAT) destek veriyor ve bildirilen sorunları etkilerine göre önceliklendiriyorum. Testlerde yapay zekâdan da yararlanıyorum.",
          "Günlük toplantıları, sprint planlamalarını ve retrospektifleri yürütüyor, sprint sonunda metrikleri ve teslim risklerini raporluyorum. Aciliyet değiştiğinde öncelikleri müşteriyle birlikte yeniden belirliyorum. Test otomasyonunun ekibin QA sürecine yayılmasına da katkı veriyorum. Bu çalışma devam ediyor."
        ]
      ],
      "tags": [
        "QA",
        "Scrum Master",
        "UAT",
        "Jira",
        "AI-assisted testing"
      ]
    },
    {
      "when": [
        "Sep 2022 – Jun 2026",
        "Eyl 2022 – Haz 2026"
      ],
      "title": [
        "Software Engineer (Full-Stack → QA Lead & Scrum Master)",
        "Yazılım Mühendisi (Full-Stack → QA Lideri ve Scrum Master)"
      ],
      "org": [
        "Snapshot AI · Flatiron Software",
        "Snapshot AI · Flatiron Software"
      ],
      "url": "https://flatiron.software/",
      "text": [
        [
          "Snapshot AI was an engineering-analytics SaaS product, launched as Snapshot Reviews and renamed in 2024. It connected to GitHub, GitLab, Jira, Trello and Shortcut, and gained LLM and RAG features, including a chat-style assistant, from late 2023. It had customers across the UK, USA, Brazil, India, Poland and other countries, and was discontinued in June 2026.",
          "I was one of two engineers at launch. I built front-end and back-end features with Express.js and tested every release to production. Later I moved fully into QA, including code review, and led the QA team. I wrote the pre-production release checklist that became our quality gate and consistently caught 3 to 5 blocking issues per release cycle.",
          "From late 2023 I tested the AI pipeline end to end, from data ingestion and embeddings to vector stores and AWS file uploads, and owned the quality of the assistant’s output. I evaluated the default prompts we shipped and stress-tested custom ones. I was part of the team that traced severe hallucinations to context-window overload, not the vector store we first suspected, and fixed them with targeted retrieval and smaller, decomposed prompts.",
          "I audited data directly in SQL against production PostgreSQL: ingestion completeness per client, whether AI-generated content was produced on schedule, and organisation-level discrepancies. I also carried out a production data deletion request for a major US media customer, scripting the deletions across every affected table and verifying complete removal.",
          "I ran root cause analysis on recurring defects, turned the fixes into process changes and reduced repeat issues. I compared staging and pre-production against production to isolate regressions before release.",
          "I handled customer issues and feature requests end to end, from demos and scoping calls to acceptance, with 2 to 3 weeks from request to release. I also built Mixpanel dashboards for user counts and engagement, and ran SEO for flatiron.software.",
          "I led the external penetration-test engagement through remediation and certification, and evidenced about 10 of about 60 controls for the ISO 27001 and SOC 2 Type 2 audits the product passed. From early 2025 I was Scrum Master for a team of up to 17."
        ],
        [
          "Snapshot AI, yazılım ekipleri için bir analitik SaaS ürünüydü. Snapshot Reviews adıyla yayına çıktı, 2024’te yeni adını aldı. GitHub, GitLab, Jira, Trello ve Shortcut’a bağlanıyordu. 2023’ün sonlarından itibaren sohbet asistanı dahil LLM ve RAG özellikleri eklendi. Birleşik Krallık, ABD, Brezilya, Hindistan, Polonya ve başka ülkelerde müşterileri vardı. Ürün Haziran 2026’da sonlandırıldı.",
          "Ürün yayına çıktığında iki mühendisten biriydim. Express.js ile ön yüz ve arka yüz özellikleri geliştirdim, canlıya çıkan her sürümü test ettim. Sonra kod incelemesi dahil tamamen QA tarafına geçtim ve QA ekibine liderlik ettim. Hazırladığım sürüm öncesi kontrol listesi ekibin kalite eşiği oldu ve her sürüm döngüsünde düzenli olarak 3 ila 5 engelleyici hata yakaladı.",
          "2023’ün sonlarından itibaren yapay zekâ hattını veri alımı ve embedding’lerden vektör veritabanlarına ve AWS dosya yüklemelerine kadar uçtan uca test ettim. Asistanın çıktı kalitesinden ben sorumluydum. Müşterilere sunduğumuz varsayılan prompt’ları değerlendirdim, özel prompt’ları zorlayıcı senaryolarla sınadım. Ciddi halüsinasyonların ilk şüphelendiğimiz vektör veritabanından değil, bağlam penceresinin aşırı dolmasından kaynaklandığını bulan ekipteydim. Sorunu hedefli veri getirme ve daha küçük parçalara bölünmüş prompt’larla çözdük.",
          "Canlı PostgreSQL veritabanında doğrudan SQL ile veri denetimi yaptım. Müşteri bazında veri alımının eksiksizliğini, yapay zekâ içeriklerinin zamanında üretilip üretilmediğini ve organizasyon düzeyindeki tutarsızlıkları inceledim. ABD’li büyük bir medya müşterisinin veri silme talebini de canlı ortamda ben yürüttüm. Etkilenen tüm tablolar için silme betiklerini yazıp çalıştırdım ve verilerin tamamen silindiğini doğruladım.",
          "Tekrarlayan hatalarda kök neden analizi yaptım, çözümleri süreç değişikliğine dönüştürdüm ve aynı sorunların tekrarını azalttım. Sürüm öncesinde regresyonları ayırmak için staging ve pre-production ortamlarını canlıyla karşılaştırdım.",
          "Müşteri sorunlarını ve özellik taleplerini demo ve kapsam görüşmelerinden kabule kadar uçtan uca yürüttüm. Talepten sürüme 2 ila 3 hafta geçiyordu. Kullanıcı sayısı ve etkileşim için Mixpanel panoları hazırladım, flatiron.software’in SEO çalışmalarını yürüttüm.",
          "Dış sızma testi sürecini iyileştirme ve sertifikasyon dahil yönettim. Ürünün geçtiği ISO 27001 ve SOC 2 Type 2 denetimlerinde yaklaşık 60 kontrolün 10 kadarı için kanıt hazırladım. 2025’in başından itibaren 17 kişiye kadar büyüyen ekibin Scrum Master’ıydım."
        ]
      ],
      "tags": [
        "QA Lead",
        "Scrum Master",
        "Express.js",
        "SQL / PostgreSQL",
        "LLM evaluation",
        "ISO 27001 / SOC 2"
      ]
    },
    {
      "when": [
        "Mar 2018 – Oct 2019",
        "Mar 2018 – Eki 2019"
      ],
      "title": [
        "Motorsports marshal",
        "Motor sporları gözetmeni"
      ],
      "org": [
        "Ankara Gözetmen Kurulu",
        "Ankara Gözetmen Kurulu"
      ],
      "text": [
        [
          "At championship races I helped keep the track safe. I relayed signals and responded to incidents on the circuit."
        ],
        [
          "Şampiyona yarışlarında pist güvenliğinden sorumluydum. Pist ekibiyle haberleşiyor ve pistteki olaylara müdahale ediyordum."
        ]
      ]
    },
    {
      "when": [
        "Oct 2019 – Mar 2020",
        "Eki 2019 – Mar 2020"
      ],
      "title": [
        "High-school mathematics tutor",
        "Lise matematik öğretmeni"
      ],
      "org": [
        "Private institution",
        "Özel kurum"
      ],
      "text": [
        [
          "I taught on evenings and weekends."
        ],
        [
          "Akşamları ve hafta sonları ders verdim."
        ]
      ]
    },
    {
      "when": [
        "2019 · 3 months",
        "2019 · 3 ay"
      ],
      "title": [
        "Summer Work and Travel",
        "Yaz dönemi Work and Travel"
      ],
      "org": [
        "Cafe Sabor · Island Park, Idaho, USA",
        "Cafe Sabor · Island Park, Idaho, ABD"
      ],
      "text": [
        [
          "I worked as a waiter and busser, and covered as manager when the manager was away."
        ],
        [
          "Garson ve komi olarak çalıştım. Müdür olmadığında yerine ben baktım."
        ]
      ]
    }
  ],
  "education": [
    {
      "when": [
        "Sep 2025 – Jun 2029 (expected)",
        "Eyl 2025 – Haz 2029 (beklenen)"
      ],
      "title": [
        "PhD candidate in Computer Engineering",
        "Bilgisayar Mühendisliği · Doktora"
      ],
      "org": [
        "Hacettepe University",
        "Hacettepe Üniversitesi"
      ],
      "url": "https://www.hacettepe.edu.tr/",
      "text": [
        [
          "My research covers machine learning for genetic data, ML-assisted LLMs and biomedical AI. My earlier coursework was in computer vision and cooperative perception."
        ],
        [
          "Genetik veriler için makine öğrenmesi, makine öğrenmesi destekli LLM’ler ve biyomedikal yapay zekâ üzerine araştırma yapıyorum. Daha önce bilgisayarlı görü ve işbirlikçi algı dersleri aldım."
        ]
      ],
      "tags": [
        "Genetic Data",
        "Biomedical AI",
        "LLMs"
      ]
    },
    {
      "when": [
        "Feb 2022 – Jan 2025",
        "Şub 2022 – Oca 2025"
      ],
      "title": [
        "MSc in Computer Engineering",
        "Bilgisayar Mühendisliği · Yüksek lisans"
      ],
      "org": [
        "Hacettepe University · Honours",
        "Hacettepe Üniversitesi · Onur derecesi"
      ],
      "url": "https://www.hacettepe.edu.tr/",
      "text": [
        [
          "My thesis, “Antimicrobial Resistance Prediction in Pathogens with Machine Learning”, compared ten classifiers across three data sources, ARDB, CARD and the NCBI Pathogen Browser."
        ],
        [
          "“Antimicrobial Resistance Prediction in Pathogens with Machine Learning” başlıklı tezimde ARDB, CARD ve NCBI Pathogen Browser verileriyle on sınıflandırma algoritmasını karşılaştırdım."
        ]
      ],
      "tags": [
        "ML Thesis",
        "Bioinformatics",
        "IEEE Published"
      ],
      "paper": true
    },
    {
      "when": [
        "Oct 2022 – Jun 2024",
        "Eki 2022 – Haz 2024"
      ],
      "title": [
        "Associate degree in Computer Programming",
        "Bilgisayar Programcılığı · Ön lisans"
      ],
      "org": [
        "Anadolu University",
        "Anadolu Üniversitesi"
      ],
      "url": "https://www.anadolu.edu.tr/",
      "text": [
        [
          "I studied software design patterns, object-oriented programming, databases and web architecture."
        ],
        [
          "Yazılım tasarım kalıpları, nesne yönelimli programlama, veritabanı tasarımı ve web mimarisi üzerine eğitim aldım."
        ]
      ]
    },
    {
      "when": [
        "Sep 2015 – Jan 2021",
        "Eyl 2015 – Oca 2021"
      ],
      "title": [
        "BSc in Mathematics",
        "Matematik · Lisans"
      ],
      "org": [
        "Hacettepe University · Honours",
        "Hacettepe Üniversitesi · Onur derecesi"
      ],
      "url": "https://www.hacettepe.edu.tr/",
      "text": [
        [
          "I studied advanced linear algebra, differential equations, probability and numerical analysis. In 2015–16 I also played American football for the Hacettepe Red Deers."
        ],
        [
          "İleri lineer cebir, diferansiyel denklemler, olasılık ve sayısal analiz çalıştım. 2015–16 sezonunda Hacettepe Red Deers Amerikan futbolu takımında oynadım."
        ]
      ]
    }
  ],
  "skills": [
    [
      [
        "Programming languages",
        "Programlama dilleri"
      ],
      [
        "Python (Advanced)",
        "TypeScript",
        "JavaScript",
        "SQL",
        "HTML5/CSS3",
        "C++"
      ]
    ],
    [
      [
        "Machine learning & AI",
        "Makine öğrenmesi ve yapay zekâ"
      ],
      [
        "PyTorch",
        "TensorFlow",
        "LLM RAG",
        "Scikit-Learn",
        "Computer Vision",
        "Bioinformatics"
      ]
    ],
    [
      [
        "Cloud & infrastructure",
        "Bulut ve altyapı"
      ],
      [
        "AWS ML Specialty",
        "AWS Solutions Architect",
        "Google Cloud Digital Leader",
        "Docker",
        "Git & GitHub"
      ]
    ],
    [
      [
        "Web & tools",
        "Web ve araçlar"
      ],
      [
        "Next.js",
        "React",
        "Express.js",
        "Playwright",
        "Cypress",
        "Postman",
        "Jira",
        "Scrum Master"
      ]
    ],
    [
      [
        "Languages",
        "Diller"
      ],
      [
        [
          "Turkish (native)",
          "Türkçe (ana dil)"
        ],
        [
          "English (fluent; e-YÖKDİL Natural Sciences 92.5/100, June 2026)",
          "İngilizce (akıcı; e-YÖKDİL Fen Bilimleri 92,5/100, Haziran 2026)"
        ],
        [
          "German (beginner)",
          "Almanca (başlangıç)"
        ]
      ]
    ]
  ],
  "social": [
    [
      "GitHub",
      "https://github.com/doruktopcu"
    ],
    [
      "LinkedIn",
      "https://www.linkedin.com/in/doruktopcu/"
    ],
    [
      "Chrome Web Store",
      "https://chromewebstore.google.com/search/mentalcrafts"
    ],
    [
      "Firefox Add-ons",
      "https://addons.mozilla.org/en-US/firefox/user/20143361/"
    ],
    [
      "Credly",
      "https://www.credly.com/users/doruk-topcu"
    ]
  ],
  "paper": {
    "title": "ASAP-ML: Antibiotic Susceptibility and Antibiogram Prediction With Machine Learning Methods",
    "journal": "IEEE Transactions on Computational Biology and Bioinformatics",
    "authors": [
      "Doruk Topcu",
      "Ebru Akcapinar Sezer"
    ],
    "doi": "10.1109/TCBBIO.2025.3634090",
    "pmid": "41247898",
    "bib": "@article{topcu2026asap,\n  title={ASAP-ML: Antibiotic Susceptibility and Antibiogram Prediction With Machine Learning Methods},\n  author={Topcu, Doruk and Akcapinar Sezer, Ebru},\n  journal={IEEE Transactions on Computational Biology and Bioinformatics},\n  volume={23},\n  number={1},\n  pages={65--74},\n  year={2026},\n  publisher={IEEE},\n  doi={10.1109/TCBBIO.2025.3634090}\n}",
    "text": [
      "Ebru Akcapinar Sezer and I compared ten machine learning classifiers using data from ARDB, CARD and the NCBI Pathogen Browser. We studied whether they could predict antibiotic susceptibility and automatically produce an antibiogram. The aim was to give clinicians a faster way to review resistance patterns.",
      "Ebru Akcapinar Sezer ile ARDB, CARD ve NCBI Pathogen Browser verileri üzerinde on makine öğrenmesi algoritmasını karşılaştırdık. Antibiyotik duyarlılığını tahmin etme ve otomatik antibiyogram oluşturma üzerine çalıştık. Amacımız, hekimlerin direnç örüntülerini daha hızlı değerlendirebilmesiydi."
    ]
  },
  "certs": [
    {
      "title": "Claude Certified Architect - Foundations",
      "provider": "Anthropic",
      "category": "ai",
      "date": [
        "Issued Jun 2026 · Expires Jun 2027",
        "Haz 2026 · Bitiş Haz 2027"
      ],
      "url": "https://www.credly.com/badges/7ae4b821-8edc-4d40-811d-4396f29df51e/public_url"
    },
    {
      "title": "Google Cloud Digital Leader",
      "provider": "Google",
      "category": "cloud",
      "date": [
        "Issued May 2026 · Expires May 2029",
        "May 2026 · Bitiş May 2029"
      ],
      "url": "https://www.credly.com/badges/1b3cc2a1-985b-4f07-9427-b82588cce87c/public_url"
    },
    {
      "title": "AWS Certified Machine Learning – Specialty",
      "provider": "Amazon Web Services (AWS)",
      "category": "aws",
      "date": [
        "Issued Aug 2025 · Expires Aug 2028",
        "Ağu 2025 · Bitiş Ağu 2028"
      ],
      "url": "https://www.credly.com/badges/d69137e2-59d9-4847-987d-1ed79c8a7c08/public_url"
    },
    {
      "title": "AWS Certified Solutions Architect – Associate",
      "provider": "Amazon Web Services (AWS)",
      "category": "aws",
      "date": [
        "Issued Aug 2023 · Expires Aug 2027 · ID YMX5G031WM4EQ6C9",
        "Ağu 2023 · Bitiş Ağu 2027 · Ref. YMX5G031WM4EQ6C9"
      ],
      "url": "https://www.credly.com/badges/f6a41f4d-8bf2-466a-89ee-42c7375965c2/public_url"
    },
    {
      "title": "AWS Partner: Generative AI Essentials",
      "provider": "Amazon Web Services (AWS)",
      "category": "aws",
      "date": [
        "Issued Apr 2025",
        "Nis 2025"
      ],
      "url": "https://www.credly.com/badges/e4786224-fa0f-48a0-b6fb-1955b422efd3/public_url"
    },
    {
      "title": "AWS Certified Cloud Practitioner",
      "provider": "Amazon Web Services (AWS)",
      "category": "aws",
      "date": [
        "Issued Jun 2023 · Expires Jul 2029 · ID 4VCKYD1CV1V4QRKL",
        "Haz 2023 · Bitiş Tem 2029 · Ref. 4VCKYD1CV1V4QRKL"
      ],
      "url": "https://www.credly.com/badges/6bf63baa-b381-4214-940e-8f119285bb32/public_url"
    },
    {
      "title": "NestJS Zero to Hero - Modern Back-End",
      "provider": "Udemy",
      "category": "web",
      "date": [
        "Issued Apr 2023",
        "Nis 2023"
      ]
    },
    {
      "title": "Meta Front-End Development Specialization",
      "provider": "Meta (Coursera)",
      "category": "web",
      "date": [
        "Issued Aug 2022",
        "Ağu 2022"
      ]
    },
    {
      "title": "Machine Learning by Andrew Ng",
      "provider": "Stanford / Coursera",
      "category": "ai",
      "date": [
        "Issued Jan 2022",
        "Oca 2022"
      ]
    },
    {
      "title": "API and API Testing",
      "provider": "BTK Akademi",
      "category": "qa",
      "date": [
        "Issued Jul 2022",
        "Tem 2022"
      ]
    },
    {
      "title": "Python & TensorFlow for Data Science",
      "provider": "BTK Akademi",
      "category": "ai",
      "date": [
        "Issued Jan 2022",
        "Oca 2022"
      ]
    },
    {
      "title": "Image Processing Track",
      "provider": "DataCamp",
      "category": "vision",
      "date": [
        "Issued Mar 2022",
        "Mar 2022"
      ]
    }
  ],
  "projects": [
    {
      "id": "ext-coffee-brew-tracker",
      "title": "Coffee Brew Tracker",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.0.0",
      "tags": [
        "Chrome Extension",
        "Interactive Timer",
        "Coffee Brewing",
        "Local Storage",
        "Productivity"
      ],
      "url": "https://chromewebstore.google.com/detail/lhmdbaeiipojbmbmockjenddjjbiifjb?utm_source=item-share-cb",
      "short": [
        "A timer and notebook for each brew",
        "Her demleme için sayaç ve tarif defteri"
      ],
      "body": [
        "Pick a barista recipe in one click or save your own. The extension calculates the coffee-to-water ratio and sounds a chime when the bloom is over. It covers 10+ methods, including V60, AeroPress, French press, Chemex and moka pot. Recipes stay on your device and work offline.",
        "Tek tıkla hazır bir barista tarifi seçebilir ya da kendi tarifini kaydedebilirsin. Eklenti kahve ve su oranını hesaplar, ön demleme bitince sesli uyarı verir. V60, AeroPress, French press, Chemex ve moka pot dahil 10’dan fazla yöntemi destekler. Tarifler cihazında kalır, internet gerekmez."
      ]
    },
    {
      "id": "ext-deep-hour",
      "title": "DeepHour",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.0.0",
      "tags": [
        "Chrome Extension",
        "Deep Work",
        "Pomodoro & Flowtime",
        "Analytics",
        "Privacy-First"
      ],
      "url": "https://chromewebstore.google.com/detail/deep-hour/fokflkiijjopnkfhjpbecfjpoigepgie",
      "short": [
        "A study clock that keeps running in the background",
        "Arka planda çalışan bir odaklanma sayacı"
      ],
      "body": [
        "Set your own intervals or pick one of seven routines, from Classic Pomodoro and Flowtime to 50/10, 90/20 Deep Work, 52/17, Animedoro and Study & Recall. The timer keeps going in the background. Goals and a 12-week heatmap show how often you sit down to work. Everything runs locally, without tracking.",
        "Çalışma ve mola sürelerini kendin belirle ya da yedi yöntemden birini seç. Klasik Pomodoro, Flowtime, 50/10, 90/20, 52/17, Animedoro ve Study & Recall hazır geliyor. Sayaç arka planda çalışırken hedeflerini ve çalışma düzenini 12 haftalık ısı haritasından takip edebilirsin. Eklenti cihazında çalışır, seni izlemez."
      ]
    },
    {
      "id": "ext-personalized-profiler",
      "title": "Personalized Profiler",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.2.0",
      "tags": [
        "Chrome Extension",
        "Local Analytics",
        "Privacy Inspector",
        "Canvas Export",
        "AI Context Generator"
      ],
      "url": "https://chromewebstore.google.com/detail/personalized-profiler/llnkcaooodbcdeinpfgcbjaehblfaflf",
      "short": [
        "What your browsing habits say about you",
        "Gezinme alışkanlıkların hakkında neler öğrenebilirsin?"
      ],
      "body": [
        "The extension maps your week by hour, tracks changes in screen habits and checks cookie security. It builds a profile from ten browsing personas, draws exportable cards on Canvas and prepares a short introduction you can paste into Claude or ChatGPT. It makes no network requests.",
        "Eklenti haftalık tarayıcı kullanımını saat saat haritalandırır, alışkanlıklarının nasıl değiştiğini gösterir ve çerez güvenliğini denetler. On farklı kullanıcı tipinden yola çıkarak profilini oluşturur. Canvas ile çizilen kartları kaydedebilir, kendini Claude veya ChatGPT’ye tanıtmak için hazırlanan metni kopyalayabilirsin. Eklenti hiçbir ağ isteği göndermez."
      ]
    },
    {
      "id": "ext-bookworm",
      "title": "BookWorm",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.0.0",
      "tags": [
        "Chrome Extension",
        "Book Tracking",
        "Web Scraper",
        "Local Storage",
        "Privacy"
      ],
      "url": "https://chromewebstore.google.com/detail/jlfijhekfaidjomhknecaonjdakpdaan?utm_source=item-share-cb",
      "short": [
        "Save the book before closing the tab",
        "Sekmeyi kapatmadan kitabı kaydet"
      ],
      "body": [
        "One click saves the title, author, cover and description from a bookshop or library catalogue. Add a book by hand, arrange your own shelves for favourites, current reads and books to read next, or export a JSON backup of your local library.",
        "Kitabevi ya da kütüphane sayfasından kitabın adını, yazarını, kapağını ve tanıtım yazısını tek tıkla kaydeder. Kitapları elle de ekleyebilir, okuyacakların, şu an okudukların ve favorilerin için ayrı raflar oluşturabilirsin. Cihazındaki kitaplığın yedeğini JSON olarak alabilirsin."
      ]
    },
    {
      "id": "ext-number-theory-lab",
      "title": "Number Theory Lab",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.0.0",
      "tags": [
        "Chrome Extension",
        "Number Theory",
        "Exact Math",
        "Arbitrary-Precision",
        "Interactive Solvers"
      ],
      "url": "https://chromewebstore.google.com/detail/cidhiojfmleajnapbmdhnopendepaigj?utm_source=item-share-cb",
      "short": [
        "Nine ways to work through number theory",
        "Sayılar teorisi sorularına adım adım çözümler"
      ],
      "body": [
        "Nine solvers show the intermediate steps, even for very large integers. Topics include GCD and LCM with the extended Euclidean algorithm, linear Diophantine equations, congruences, the Chinese remainder theorem, Euler’s φ, Möbius μ, prime factors and the Legendre symbol. There’s also a place to try sequence formulas and search theorems.",
        "Dokuz araç, çok büyük tam sayılarda bile çözümün her adımını gösterir. Genişletilmiş Öklid algoritmasıyla EBOB ve EKOK, doğrusal Diofant denklemleri, denklikler, Çin kalan teoremi, Euler’in φ ve Möbius’un μ fonksiyonları, asal çarpanlar ve Legendre sembolü üzerinde çalışabilirsin. Dizi formüllerini denemek ve teoremleri aramak için de ayrı bölümler var."
      ]
    },
    {
      "id": "ext-badgesaver-credly",
      "title": "BadgeSaver for Credly",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.0.0",
      "tags": [
        "Chrome Extension",
        "Credly",
        "Certifications",
        "Career Roadmaps",
        "Markdown Export"
      ],
      "url": "https://chromewebstore.google.com/detail/mnfoakgnggceojadogcechdoohfancnd?utm_source=item-share-cb",
      "short": [
        "Badges earned and the ones to pursue next",
        "Aldığın ve sıraya koyduğun sertifikalar"
      ],
      "body": [
        "Save a badge or an entire public Credly wallet with high-resolution artwork in one click. The offline collection sorts badges by field, including cloud, cybersecurity, AI/ML and DevOps. Turn a wish list into a learning plan, follow progress as you go and export to JSON, CSV or Markdown.",
        "Bir rozeti ya da herkese açık bir Credly cüzdanının tamamını yüksek çözünürlüklü görselleriyle tek tıkla kaydet. Eklenti rozetleri bulut, siber güvenlik, yapay zekâ, makine öğrenmesi ve DevOps gibi alanlara göre ayırır. Çevrimdışı çalışır. Almak istediğin sertifikaları sıralayabilir, ilerlemeni izleyebilir ve listeyi JSON, CSV veya Markdown olarak dışa aktarabilirsin."
      ]
    },
    {
      "id": "ext-eye-health-tracker",
      "title": "EyeHealthTracker",
      "category": "extensions",
      "categoryLabel": "Chrome Extension",
      "version": "1.1.1",
      "tags": [
        "Chrome Extension",
        "Health & Wellness",
        "20-20-20 Rule",
        "Break Reminder",
        "Habit Tracker"
      ],
      "url": "https://chromewebstore.google.com/detail/ghfkfobnmmhpaonmjmokbaalgdhbinbb?utm_source=item-share-cb",
      "short": [
        "A reminder to look away from the screen",
        "Ekrandan gözünü ayırma vakti"
      ],
      "body": [
        "A 20-second timer guides short screen breaks based on the 20-20-20 rule. Choose daily eye exercises and see them on an activity calendar. The extension also includes an Eye Wiki and a full-screen desktop view for high-resolution displays.",
        "20-20-20 kuralına göre mola zamanı geldiğinde hatırlatır ve 20 saniye sayar. Günlük göz egzersizlerini seçip takvimden takip edebilirsin. Eye Wiki adlı bilgi bölümü ve yüksek çözünürlüklü masaüstü ekranlar için tam ekran modu da var."
      ]
    },
    {
      "id": "ext-derin-bir-nefes",
      "title": "DerinBirNefes - Breathwork & Mindfulness",
      "category": "extensions",
      "categoryLabel": "Firefox Add-on",
      "version": "1.0.0",
      "tags": [
        "Firefox Add-on",
        "Mindfulness",
        "Breathwork",
        "Offline Local Storage",
        "Privacy-First"
      ],
      "url": "https://addons.mozilla.org/en-US/firefox/addon/derinbirnefes-breathwork/",
      "short": [
        "Set the pace for a breathing break",
        "Nefes molasının ritmini kendin belirle"
      ],
      "body": [
        "Follow one of five rhythms or set your own. The presets are Physiological Sigh, Box Breathing, 4-7-8, Coherent (5.5 seconds) and Awakening (4-2-4). Choose from five themes, see a heatmap of your routine and review minutes from the past 14 days. Everything stays on the device, with no analytics service.",
        "Beş ritimden birini seçebilir ya da kendi ritmini oluşturabilirsin. Hazır seçenekler fizyolojik iç çekiş, kutu nefesi, 4-7-8, Coherent (5,5 saniye) ve Awakening (4-2-4). Beş tema var. Isı haritası düzenini, son 14 günün özeti ise nefes çalışmalarına kaç dakika ayırdığını gösterir. Kayıtların cihazında kalır, eklenti herhangi bir analiz servisi kullanmaz."
      ]
    },
    {
      "id": "ext-omniqa-testing-companion",
      "title": "OmniQA - All-Inclusive QA & Test Companion",
      "category": "extensions",
      "categoryLabel": "Firefox Add-on",
      "version": "1.2.0",
      "tags": [
        "Firefox Add-on",
        "QA & Test Assist",
        "Playwright & Cypress",
        "Web Vitals",
        "API Mocks",
        "Privacy-First"
      ],
      "url": "https://addons.mozilla.org/en-US/firefox/addon/omniqa-testing-companion/",
      "short": [
        "From a marked screenshot to a bug report",
        "Ekran görüntüsünden hata raporuna"
      ],
      "body": [
        "Annotate screenshots, mark moments in a screen recording and export a Markdown bug report in one click. Compare 58 device layouts with synchronised scrolling and input. QA Advisor runs 40+ checks across accessibility, UX, SEO, security and Web Vitals. It also includes a local API workbench and mocks, a form fuzzer and a test recorder for Playwright, Cypress, Selenium and WebdriverIO. No server or tracking is involved.",
        "Ekran görüntüsüne not düş, kayıtta hatanın yaşandığı anı işaretle ve tek tıkla Markdown raporu al. Kaydırma ve veri girişi eşzamanlı olduğu için 58 cihaz görünümünü karşılaştırabilirsin. QA Advisor erişilebilirlik, kullanıcı deneyimi, SEO, güvenlik ve Web Vitals için 40’tan fazla kontrol yapar. API isteklerini deneme, yanıtları taklit etme, formları beklenmedik girdilerle sınama ve Playwright, Cypress, Selenium veya WebdriverIO için test kaydı alma araçları da var. Sunucu gerekmez, kullanıcı takibi yapılmaz."
      ]
    },
    {
      "id": "missvarpath",
      "title": "MissVarPath Missense Predictor",
      "category": "bioinformatics",
      "categoryLabel": "ML & Bioinformatics",
      "tags": [
        "Genomics",
        "ClinVar",
        "OpenCravat",
        "Python",
        "Variant Analysis",
        "Teknofest Semi-finalist",
        "LightGBM",
        "Data Leakage Audit"
      ],
      "url": "https://github.com/doruktopcu/MissVarPath-Missense-Detection",
      "short": [
        "Which missense variants are likely to cause disease?",
        "Hangi yanlış anlamlı varyantlar hastalığa yol açabilir?"
      ],
      "body": [
        "A LightGBM classifier for missense variant pathogenicity, built on ClinVar variants annotated with OpenCRAVAT. I advised team ClariGen to the semi-finals of Teknofest AI in Health (report score 91.5, finalist cut-off 93). I also led a two-round leakage audit showing how much of a near-perfect F1 (0.990) came from leakage and label circularity. Paper in preparation.",
        "OpenCRAVAT ile anotasyon eklenmiş ClinVar varyantları üzerinde çalışan, yanlış anlamlı varyantların patojenliğini sınıflandıran bir LightGBM modeli. Teknofest Sağlıkta Yapay Zekâ yarışmasında yarı finale kalan ClariGen takımına danışmanlık yaptım (rapor puanı 91,5, final barajı 93). Neredeyse kusursuz görünen F1 skorunun (0,990) ne kadarının veri sızıntısından ve etiket döngüselliğinden geldiğini gösteren iki aşamalı denetimi yönettim. Makalesi hazırlanıyor."
      ]
    },
    {
      "id": "brain-tumor",
      "title": "Brain Tumor Detector",
      "category": "bioinformatics",
      "categoryLabel": "ML & Bioinformatics",
      "tags": [
        "Deep Learning",
        "CNN",
        "Medical Imaging",
        "PyTorch"
      ],
      "url": "https://github.com/doruktopcu/Brain-Tumor-Detector",
      "short": [
        "Identifying tumour regions in brain MRI scans",
        "Beyin MR görüntülerinde tümör bölgelerinin belirlenmesi"
      ],
      "body": [
        "For my CMP684 term project at Hacettepe, I built a convolutional neural network in PyTorch to identify tumour regions in brain MRI scans.",
        "Hacettepe’deki CMP684 dersinin dönem projesinde, beyin MR görüntülerindeki tümör bölgelerini belirlemek için PyTorch ile evrişimli bir sinir ağı geliştirdim."
      ]
    },
    {
      "id": "ben-mole",
      "title": "Ben Mole Tracker",
      "category": "bioinformatics",
      "categoryLabel": "ML & Bioinformatics",
      "tags": [
        "Computer Vision",
        "Health Tech",
        "Python",
        "TensorFlow",
        "In Progress"
      ],
      "url": "https://github.com/doruktopcu/Ben-Mole-Tracker",
      "short": [
        "Following changes in skin pigmentation over time",
        "Benlerdeki renk değişimini zaman içinde izleme"
      ],
      "body": [
        "I’m exploring how computer vision can track changes in a mole’s colour over time and flag potentially concerning patterns. The prototype uses Python and TensorFlow.",
        "Benlerin rengindeki değişimleri zaman içinde izlemek ve dikkat gerektirebilecek örüntüleri belirlemek için bilgisayarlı görü üzerine çalışıyorum. Prototipte Python ve TensorFlow kullanıyorum."
      ]
    },
    {
      "id": "rrem",
      "title": "RREM: Real-time Road Elements Monitor",
      "category": "vision",
      "categoryLabel": "Vision & Perception",
      "tags": [
        "YOLO11",
        "Computer Vision",
        "ADAS",
        "Object Detection",
        "CUDA",
        "PyTorch"
      ],
      "url": "https://github.com/doruktopcu/RREM-Real-time-Road-Elements-Monitor",
      "short": [
        "Real-time warnings for 20 road hazard categories",
        "20 farklı yol tehlikesi için anlık uyarılar"
      ],
      "body": [
        "This driver assistance project uses YOLO11 to assess several zones of the road at once. It warns about 20 classes of hazards, including vulnerable road users, animals, potholes and fire. I optimised it for Apple Silicon (MPS) and NVIDIA CUDA. It scored 0.835 mAP@50.",
        "Bu sürücü destek sistemi YOLO11 ile yolun birden fazla bölgesini aynı anda değerlendirir. Korunmasız yol kullanıcıları, hayvanlar, çukurlar ve yangın dahil 20 sınıfta anlık uyarı verir. Apple Silicon (MPS) ve NVIDIA CUDA için optimize ettiğim modelin mAP@50 skoru 0,835."
      ]
    },
    {
      "id": "ccskde",
      "title": "CCSKDE / Scene-SKDE Traffic Hazard Detection",
      "category": "vision",
      "categoryLabel": "Vision & Perception",
      "tags": [
        "Computer Vision",
        "Traffic AI",
        "Keypoint Estimation",
        "PyTorch"
      ],
      "url": "https://github.com/doruktopcu/CCSKDE",
      "short": [
        "Anticipating hazards as a traffic scene unfolds",
        "Trafikteki tehlikeleri önceden kestirmek"
      ],
      "body": [
        "This project uses Context-Conditioned Sequential Keypoint Density Estimation to forecast traffic hazards and unusual events in real time. It looks at how the distribution of keypoints changes as the scene develops.",
        "Proje, görüntüdeki anahtar noktaların dağılımını sahnenin bağlamıyla birlikte zaman içinde değerlendiriyor. Amaç, trafikteki tehlikeleri ve olağan dışı durumları gerçek zamanlı olarak öngörmek."
      ]
    }
  ]
};

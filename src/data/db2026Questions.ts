import type { Question } from "../types/quiz";

export const DB_2026_QUESTIONS: Question[] = [
  {
    "block": 1,
    "sourceId": 1,
    "prompt": "Деректер базасы дегеніміз не? Оның негізгі мақсатын түсіндіріңіз.",
    "answers": [
      "Деректер базасы (ДБ) — белгілі бір пәндік облысқа қатысты реттелген, өзара байланысты деректердің компьютер жадында сақталған жиынтығы. Негізгі мақсаты — деректерді орталықтандырып сақтау, жылдам іздеу, жаңарту, қайталануды азайту және көптеген пайдаланушыларға қауіпсіз қолжетімділік беру."
    ]
  },
  {
    "block": 1,
    "sourceId": 2,
    "prompt": "Дерек, ақпарат және деректер базасы ұғымдарының айырмашылығын атаңыз.",
    "answers": [
      "Дерек — өңделмеген шикі фактілер, сандар немесе таңбалар (мысалы, «25», «Алматы»). Ақпарат — өңделген, мағынасы бар және шешім қабылдауға жарамды деректер. Деректер базасы — сол деректерді жүйелі сақтайтын және басқаратын құрылымдалған қойма."
    ]
  },
  {
    "block": 1,
    "sourceId": 3,
    "prompt": "ДҚБЖ дегеніміз не және ол қандай негізгі қызметтер атқарады?",
    "answers": [
      "ДҚБЖ (Деректер қорын басқару жүйесі) — деректер базасын құру, сақтау, өңдеу және қорғауға арналған бағдарламалық кешен (MySQL, PostgreSQL, Oracle). Негізгі қызметтері: деректерді сипаттау (DDL), өңдеу (DML), сұраныстарды орындау, транзакцияларды басқару, резервтік көшіру және қауіпсіздікті қамтамасыз ету."
    ]
  },
  {
    "block": 1,
    "sourceId": 4,
    "prompt": "ДҚБЖ-ның тілдік құралдарына қандай SQL командаларының топтары жатады?",
    "answers": [
      "SQL тілдік құралдары 4 негізгі топқа бөлінеді: DDL (Data Definition Language — құрылымды анықтау: CREATE, ALTER, DROP), DML (Data Manipulation Language — деректерді өңдеу: SELECT, INSERT, UPDATE, DELETE), DCL (Data Control Language — құқықтарды басқару: GRANT, REVOKE) және TCL (Transaction Control Language — транзакциялар: COMMIT, ROLLBACK, SAVEPOINT)."
    ]
  },
  {
    "block": 1,
    "sourceId": 5,
    "prompt": "Деректер базасының архитектурасы ұғымын түсіндіріңіз.",
    "answers": [
      "Деректер базасының архитектурасы — деректерді сақтау, өңдеу және пайдаланушыға ұсыну деңгейлерінің құрылымдық сұлбасы. Классикалық ANSI-SPARC үш деңгейлі архитектурасы сыртқы (пайдаланушы көріністері), тұжырымдамалық (жалпы логикалық құрылым) және ішкі (физикалық сақтау) деңгейлерден тұрады."
    ]
  },
  {
    "block": 1,
    "sourceId": 6,
    "prompt": "Логикалық және физикалық деректер тәуелсіздігі дегеніміз не?",
    "answers": [
      "Логикалық тәуелсіздік — тұжырымдамалық сұлбаны (жаңа баған/кесте қосу) өзгерткенде сыртқы көріністер мен қолданбалы бағдарламаларды қайта жазуды қажет етпеуі. Физикалық тәуелсіздік — деректерді дискіде сақтау тәсілін, индекстерді немесе файл орналасуын өзгерткенде логикалық сұлбаның өзгеріссіз қалуы."
    ]
  },
  {
    "block": 1,
    "sourceId": 7,
    "prompt": "Деректер моделі дегеніміз не? Негізгі модельдерді атаңыз.",
    "answers": [
      "Деректер моделі — деректердің құрылымын, олардың арасындағы байланыстарды және шектеулерді сипаттайтын ережелер жиынтығы. Негізгі модельдер: иерархиялық (ағаш тәрізді), желілік (граф), реляциялық (кестелік), объектілі-бағытталған және NoSQL (құжаттық, кілт-мән, бағандық, графтық)."
    ]
  },
  {
    "block": 1,
    "sourceId": 8,
    "prompt": "Реляциялық деректер моделінің негізгі ерекшелігін түсіндіріңіз.",
    "answers": [
      "Эдгар Кодд ұсынған реляциялық модельде барлық деректер екі өлшемді кестелер (қатынастар) түрінде сақталады. Кестедегі әр жол бірегей, бағандардағы деректер бір типті болады, ал кестелер арасындағы байланыс бастапқы (PRIMARY KEY) және сыртқы (FOREIGN KEY) кілттер арқылы орнатылады."
    ]
  },
  {
    "block": 1,
    "sourceId": 9,
    "prompt": "Кесте, жол, баған және атрибут ұғымдарын түсіндіріңіз.",
    "answers": [
      "Кесте (қатынас) — бір түрдегі объектілер туралы деректер жиынтығы. Жол (жазба, кортеж) — бір нақты объектіні сипаттайтын деректер жиыны. Баған (өріс) — кестенің тік бағыттағы бөлігі. Атрибут — объектінің қасиетін білдіретін баған атауы (мысалы, LastName, Price)."
    ]
  },
  {
    "block": 1,
    "sourceId": 10,
    "prompt": "Бастапқы және сыртқы кілттердің қызметін атаңыз?",
    "answers": [
      "Бастапқы кілт (PRIMARY KEY) — кестедегі әрбір жолды бірегей анықтайды, қайталанбайды және NULL мән қабылдамайды. Сыртқы кілт (FOREIGN KEY) — бір кестенің бағанын екінші кестенің бастапқы кілтімен байланыстырып, сілтемелік тұтастықты қамтамасыз етеді."
    ]
  },
  {
    "block": 1,
    "sourceId": 11,
    "prompt": "Реляциялық алгебра дегеніміз не? Негізгі операцияларын атаңыз.",
    "answers": [
      "Реляциялық алгебра — реляциялық кестелермен орындалатын формалды операциялар жүйесі. Негізгі операциялары: таңдау (σ — жолдарды сүзу), проекция (π — бағандарды таңдау), біріктіру (∪), қиылысу (∩), айырым (−), декарттық көбейтінді (×) және қосу (JOIN)."
    ]
  },
  {
    "block": 1,
    "sourceId": 12,
    "prompt": "Деректер тұтастығының негізгі түрлерін атаңыз.",
    "answers": [
      "1) Мәндер тұтастығы (Entity Integrity) — PRIMARY KEY NULL және қайталанбайтын болуы; 2) Сілтемелік тұтастық (Referential Integrity) — FOREIGN KEY бар мәнге сілтеме жасауы; 3) Домендік тұтастық — мәндердің типке, форматқа және CHECK/NOT NULL шектеулеріне сәйкес болуы."
    ]
  },
  {
    "block": 1,
    "sourceId": 13,
    "prompt": "Деректер базасын жобалаудың негізгі кезеңдерін атаңыз.",
    "answers": [
      "1) Талаптарды талдау; 2) Тұжырымдамалық (концептуалды) жобалау — ER-модель құру; 3) Логикалық жобалау — кестелерге көшіру және қалыпқа келтіру (1ҚФ–3ҚФ); 4) Физикалық жобалау — ДҚБЖ таңдау, индекстер мен сақтау құрылымын баптау; 5) Іске асыру және тестілеу."
    ]
  },
  {
    "block": 1,
    "sourceId": 14,
    "prompt": "ER-модельдегі мән, атрибут және байланыс ұғымдарын түсіндіріңіз?",
    "answers": [
      "Мән (Entity) — жүйеде сақталатын дербес объект немесе түсінік (мысалы, Student, Order). Атрибут — мәннің қасиеті (мысалы, Name, Date). Байланыс (Relationship) — мәндер арасындағы логикалық қатынас (1:1, 1:N, M:N)."
    ]
  },
  {
    "block": 1,
    "sourceId": 15,
    "prompt": "Кестелерді қалыпқа келтірудің мақсаты қандай?",
    "answers": [
      "Қалыпқа келтіру (нормализация) — деректердің артық қайталануын жою, жазу/жаңарту/өшіру кезіндегі аномалияларды болдырмау және деректер базасының логикалық құрылымын тиімді әрі тұтас ету."
    ]
  },
  {
    "block": 1,
    "sourceId": 16,
    "prompt": "1ҚФ, 2ҚФ және 3ҚФ ұғымдарын қысқаша түсіндіріңіз.",
    "answers": [
      "1ҚФ: барлық ұяшықтар атомарлы (бөлінбейтін) мәндерден тұрады, қайталанатын топтар жоқ. 2ҚФ: 1ҚФ орындалады және кілттік емес атрибуттар құрамдас кілттің барлық бөлігіне толық тәуелді. 3ҚФ: 2ҚФ орындалады және кілттік емес атрибуттар арасында транзитивтік тәуелділік жоқ."
    ]
  },
  {
    "block": 1,
    "sourceId": 17,
    "prompt": "Логикалық жобалау дегеніміз не?",
    "answers": [
      "Логикалық жобалау — тұжырымдамалық ER-модельді нақты деректер моделіне (әдетте реляциялық кестелерге) аудару, бастапқы және сыртқы кілттерді анықтау, деректер типтерін белгілеу және кестелерді 3ҚФ деңгейіне дейін қалыпқа келтіру кезеңі."
    ]
  },
  {
    "block": 1,
    "sourceId": 18,
    "prompt": "Физикалық жобалау дегеніміз не және оның негізгі міндеттері қандай?",
    "answers": [
      "Физикалық жобалау — логикалық сұлбаны нақты ДҚБЖ ортасында тиімді орналастыру кезеңі. Негізгі міндеттері: нақты деректер типтерін таңдау, индекстер құру, дискілік кеңістікті және партициялауды баптау, сұраныс өнімділігін оңтайландыру және қауіпсіздік шараларын енгізу."
    ]
  },
  {
    "block": 1,
    "sourceId": 19,
    "prompt": "SQL дегеніміз не және оның негізгі қызметі қандай?",
    "answers": [
      "SQL (Structured Query Language) — реляциялық деректер базаларын құруға, деректерді енгізуге, іздеуге, жаңартуға, өшіруге және қолжетімділік құқықтарын басқаруға арналған стандартталған сұраныстар тілі."
    ]
  },
  {
    "block": 1,
    "sourceId": 20,
    "prompt": "DDL, DML, DCL және TCL командалар топтарын атаңыз?",
    "answers": [
      "DDL (құрылым): CREATE, ALTER, DROP, TRUNCATE. DML (деректер): SELECT, INSERT, UPDATE, DELETE. DCL (қолжетімділік): GRANT, REVOKE. TCL (транзакциялар): COMMIT, ROLLBACK, SAVEPOINT, START TRANSACTION."
    ]
  },
  {
    "block": 1,
    "sourceId": 21,
    "prompt": "SELECT сұранысының негізгі құрылымын жазыңыз.",
    "answers": [
      "SELECT бағандар FROM кесте_атауы [JOIN ...] [WHERE шарт] [GROUP BY баған] [HAVING топ_шарты] [ORDER BY баған ASC|DESC] [LIMIT сан];"
    ],
    "isCode": true
  },
  {
    "block": 1,
    "sourceId": 22,
    "prompt": "WHERE және ORDER BY операторларының қызметін түсіндіріңіз.",
    "answers": [
      "WHERE операторы берілген шарт бойынша жолдарды сүзіп алу үшін қолданылады (топтауға дейін орындалады). ORDER BY операторы сұраныс нәтижесін бір немесе бірнеше баған бойынша өсу (ASC) не кему (DESC) ретімен сұрыптайды."
    ]
  },
  {
    "block": 1,
    "sourceId": 23,
    "prompt": "Транзакция дегеніміз не?",
    "answers": [
      "Транзакция — деректер базасында біртұтас логикалық бірлік ретінде орындалатын операциялар тізбегі. Ол не толығымен орындалады (COMMIT), не қате туындағанда бастапқы күйіне толық қайтарылады (ROLLBACK)."
    ]
  },
  {
    "block": 1,
    "sourceId": 24,
    "prompt": "COMMIT және ROLLBACK командаларының қызметін түсіндіріңіз.",
    "answers": [
      "COMMIT — транзакция барысында жасалған барлық өзгерістерді деректер базасында тұрақты бекітеді. ROLLBACK — транзакция аяқталмай тұрып немесе қате шыққанда барлық өзгерістерді жойып, базаны бастапқы күйіне қайтарады."
    ]
  },
  {
    "block": 1,
    "sourceId": 25,
    "prompt": "Авторизация және аутентификация ұғымдарының айырмашылығын түсіндіріңіз.",
    "answers": [
      "Аутентификация — пайдаланушының кім екенін тексеру процесі (логин, пароль, токен арқылы «сен кімсің?»). Авторизация — аутентификациядан өткен пайдаланушыға қандай ресурсқа және қандай әрекеттерге (SELECT, INSERT, т.б.) рұқсат барын анықтау («саған не істеуге болады?»)."
    ]
  },
  {
    "block": 1,
    "sourceId": 26,
    "prompt": "ДҚБЖ-дегі пайдаланушы, рөл және құқық ұғымдарын атаңыз.",
    "answers": [
      "Пайдаланушы (User) — ДҚБЖ-ге қосылатын нақты аккаунт. Құқық (Privilege) — белгілі бір объектіге (кесте, VIEW) операция жасау рұқсаты. Рөл (Role) — пайдаланушыларға топтап тағайындауға ыңғайлы құқықтар жиынтығы (мысалы, db_operator)."
    ]
  },
  {
    "block": 1,
    "sourceId": 27,
    "prompt": "Индекс және VIEW ұғымдарын түсіндіріңіз.",
    "answers": [
      "Индекс — кестедегі деректерді іздеуді жылдамдататын арнайы іздеу құрылымы (кітаптың мазмұны сияқты). VIEW (көрініс) — сақталған SELECT сұранысына негізделген виртуалды кесте; ол деректерді бөлек сақтамайды, тек қауіпсіздік пен сұранысты жеңілдету үшін қолданылады."
    ]
  },
  {
    "block": 1,
    "sourceId": 28,
    "prompt": "Сақталған процедура мен триггердің қызметін атаңыз.",
    "answers": [
      "Сақталған процедура (Stored Procedure) — ДҚБЖ-де сақталып, CALL командасымен шақырылатын дайын SQL сценарийі. Триггер (Trigger) — кестеде INSERT, UPDATE немесе DELETE оқиғасы орын алғанда автоматты түрде іске қосылатын процедура."
    ]
  },
  {
    "block": 1,
    "sourceId": 29,
    "prompt": "Бұлттық деректер базасы дегеніміз не?",
    "answers": [
      "Бұлттық деректер базасы — бұлттық платформаларда (AWS RDS, Google Cloud SQL, Azure SQL) орналасқан және интернет арқылы басқарылатын ДБ. Ол автоматты масштабтау, резервтік көшіру және жоғары қолжетімділік береді."
    ]
  },
  {
    "block": 1,
    "sourceId": 30,
    "prompt": "NoSQL деректер базаларының негізгі түрлерін атаңыз",
    "answers": [
      "NoSQL ДБ 4 негізгі түрі бар: 1) Кілт-мән (Key-Value — Redis); 2) Құжаттық (Document — MongoDB); 3) Бағандық (Column-family — Cassandra); 4) Графтық (Graph — Neo4j)."
    ]
  },
  {
    "block": 2,
    "sourceId": 31,
    "prompt": "Файлдық жүйе мен деректер базасында ақпарат сақтауды салыстырыңыз.",
    "answers": [
      "Файлдық жүйеде деректер жеке файлдарда сақталады, қайталануы көп, іздеу баяу және бір уақытта бірнеше пайдаланушының өзгертуі қиын. Деректер базасында деректер орталықтандырылған, тұтастық пен қауіпсіздік сақталады, транзакциялар мен жылдам SQL іздеуі бар."
    ]
  },
  {
    "block": 2,
    "sourceId": 32,
    "prompt": "Деректер базасын қолданудың артықшылықтары мен ықтимал кемшіліктерін талдаңыз.",
    "answers": [
      "Артықшылықтары: деректердің қайталанбауы, жоғары тұтастық, жылдам іздеу, көппайдаланушылық қолжетімділік, қауіпсіздік. Кемшіліктері: аппараттық/бағдарламалық ресурстарға жоғары талап, енгізу мен қолдау күрделілігі, білікті мамандар қажеттілігі."
    ]
  },
  {
    "block": 2,
    "sourceId": 33,
    "prompt": "MySQL, PostgreSQL және Microsoft Access жүйелерінің қолданылу салаларын салыстырыңыз.",
    "answers": [
      "MySQL — веб-қосымшалар мен жоғары жүктемелі оқу/интернет-жобаларда кең таралған. PostgreSQL — күрделі корпоративтік, аналитикалық және геоақпараттық жүйелерге арналған қуатты ДҚБЖ. MS Access — шағын кеңселік және оқу-десктоптық жергілікті базалар үшін қолданылады."
    ]
  },
  {
    "block": 2,
    "sourceId": 34,
    "prompt": "ДҚБЖ құрамындағы сұраныстар процессоры, сақтау менеджері және транзакциялар менеджерінің қызметін түсіндіріңіз.",
    "answers": [
      "Сұраныстар процессоры SQL сұранысын талдап, оңтайлы орындау жоспарын құрады. Сақтау менеджері дискідегі деректер мен буферлік жадыны басқарады. Транзакциялар менеджері ACID қасиеттерін, бұғаттауларды (locks) және апаттан қалпына келтіруді қамтамасыз етеді."
    ]
  },
  {
    "block": 2,
    "sourceId": 35,
    "prompt": "ANSI-SPARC архитектурасының сыртқы, тұжырымдамалық және ішкі деңгейлерін салыстырыңыз.",
    "answers": [
      "Сыртқы деңгей — әр пайдаланушы көретін жеке көріністер (VIEW). Тұжырымдамалық деңгей — бүкіл базаның ортақ логикалық құрылымы (кестелер мен байланыстар). Ішкі деңгей — деректердің дискідегі физикалық сақталу тәсілі мен индекстер."
    ]
  },
  {
    "block": 2,
    "sourceId": 36,
    "prompt": "Логикалық тәуелсіздік пен физикалық тәуелсіздіктің айырмашылығын мысалмен түсіндіріңіз.",
    "answers": [
      "Физикалық тәуелсіздік: Products кестесіне индекс қоссақ немесе файлды басқа дискіге көшірсек, SELECT сұранысы өзгермейді. Логикалық тәуелсіздік: Students кестесіне жаңа Email бағанын қоссақ, бұрынғы VIEW немесе студенттер тізімін шығаратын бағдарлама бұзылмай жұмыс істей береді."
    ]
  },
  {
    "block": 2,
    "sourceId": 37,
    "prompt": "Иерархиялық және желілік деректер модельдерін салыстырыңыз.",
    "answers": [
      "Иерархиялық модельде деректер «ата-ана — бала» (1:N) ағаш құрылымында сақталады, әр түйіннің тек бір ата-анасы болады. Желілік модельде (граф) бір түйіннің бірнеше ата-анасы болуы мүмкін (M:N байланысын тікелей қолдайды), бірақ навигациясы күрделірек."
    ]
  },
  {
    "block": 2,
    "sourceId": 38,
    "prompt": "Реляциялық және объектілі-бағытталған модельдердің айырмашылығын талдаңыз.",
    "answers": [
      "Реляциялық модель деректерді кестелерде сақтап, математикалық жиындар теориясына сүйенеді. Объектілі-бағытталған модель деректерді объектілер түрінде (атрибуттар + әдістер) сақтап, инкапсуляция мен мұрагерлікті қолдайды, мультимедиа мен күрделі құрылымдарға тиімді."
    ]
  },
  {
    "block": 2,
    "sourceId": 39,
    "prompt": "PRIMARY KEY, UNIQUE және FOREIGN KEY шектеулерін салыстырыңыз.",
    "answers": [
      "PRIMARY KEY — кестеде біреу ғана болады, бірегей және NULL болмайды. UNIQUE — мәндердің бірегейлігін тексереді, кестеде бірнешеу бола алады және NULL мәнге рұқсат бере алады. FOREIGN KEY — басқа кестенің PRIMARY KEY/UNIQUE бағанына сілтеме жасап, байланыс орнатады."
    ]
  },
  {
    "block": 2,
    "sourceId": 40,
    "prompt": "Сілтемелік тұтастықтың бұзылу жағдайларын мысалмен түсіндіріңіз.",
    "answers": [
      "Сілтемелік тұтастық: 1) Orders кестесіне Customers кестесінде жоқ CustomerID = 999 жазбасын қосқанда; 2) Тапсырыстары бар клиентті Customers кестесінен ON DELETE CASCADE немесе алдын ала өшірусіз тікелей жойғанда бұзылады."
    ]
  },
  {
    "block": 2,
    "sourceId": 41,
    "prompt": "Реляциялық алгебра мен реляциялық есептеудің айырмашылығын түсіндіріңіз.",
    "answers": [
      "Реляциялық алгебра — процедуралық тіл (нәтижені алу үшін қандай операцияларды қандай ретпен орындау керектігін көрсетеді). Реляциялық есептеу — декларативті тіл (қалай орындауды емес, тек қандай нәтиже керектігін сипаттайды; SQL соған жақын)."
    ]
  },
  {
    "block": 2,
    "sourceId": 42,
    "prompt": "Таңдау, проекция және біріктіру операцияларын SQL операторларымен сәйкестендіріңіз.",
    "answers": [
      "Таңдау (σ — жолдарды сүзу) → WHERE операторы. Проекция (π — бағандарды алу) → SELECT баған1, баған2. Біріктіру (∪) → UNION операторы, ал кестелерді байланыстыру (⋈) → JOIN операторы."
    ]
  },
  {
    "block": 2,
    "sourceId": 43,
    "prompt": "Тұжырымдамалық, логикалық және физикалық жобалауды салыстырыңыз.",
    "answers": [
      "Тұжырымдамалық жобалау — ДҚБЖ-ға тәуелсіз ER-диаграмма құру. Логикалық жобалау — ER-модельді кестелерге айналдыру және 3ҚФ-қа келтіру. Физикалық жобалау — нақты ДҚБЖ-де типтер, индекстер және сақтау параметрлерін баптау."
    ]
  },
  {
    "block": 2,
    "sourceId": 44,
    "prompt": "ER-модельдегі 1:1, 1:N және M:N байланыстарын мысалдармен түсіндіріңіз.",
    "answers": [
      "1:1 (бірге-бір): Адам — Жеке куәлік. 1:N (бірге-көп): Топ — Студенттер (бір топта көп студент). M:N (көпке-көп): Тапсырыс — Тауар (аралық OrderItems кестесі арқылы шешіледі)."
    ]
  },
  {
    "block": 2,
    "sourceId": 45,
    "prompt": "1ҚФ пен 2ҚФ талаптарының айырмашылығын талдаңыз.",
    "answers": [
      "1ҚФ тек бағандардың атомарлы болуын (бір ұяшықта бір ғана мән) талап етеді. 2ҚФ 1ҚФ-тың орындалуын және құрамдас бастапқы кілті бар кестеде барлық кілттік емес бағандардың сол кілттің бір бөлігіне емес, бүкіл кілтке толық тәуелді болуын талап етеді."
    ]
  },
  {
    "block": 2,
    "sourceId": 46,
    "prompt": "Функционалдық және транзитивтік тәуелділіктің қалыпқа келтірудегі рөлін түсіндіріңіз.",
    "answers": [
      "Функционалдық тәуелділік (A → B) 2ҚФ-та жартылай тәуелділікті жою үшін талданады. Транзитивтік тәуелділік (A → B және B → C) 3ҚФ-та жойылады: яғни кілттік емес баған басқа кілттік емес бағанға тәуелді болмауы тиіс, ол жеке кестеге шығарылады."
    ]
  },
  {
    "block": 2,
    "sourceId": 47,
    "prompt": "Логикалық және физикалық жобалаудың айырмашылығын салыстырыңыз.",
    "answers": [
      "Логикалық жобалау «не сақталады?» деген сұраққа жауап береді (кестелер, кілттер, қалыпқа келтіру). Физикалық жобалау «қалай жылдам әрі тиімді сақталады?» деген сұраққа жауап береді (индекстер, дискілік блоктар, партициялар, нақты ДҚБЖ типтері)."
    ]
  },
  {
    "block": 2,
    "sourceId": 48,
    "prompt": "Индекс пен кесте құрылымының сұраныс өнімділігіне әсерін талдаңыз.",
    "answers": [
      "Дұрыс таңдалған индекс WHERE, JOIN және ORDER BY операцияларын ондаған есе жылдамдатады (толық кестені сканерлеудің орнына B-Tree іздеу). Ал артық индекстер INSERT/UPDATE/DELETE жылдамдығын төмендетеді және қосымша жады алады."
    ]
  },
  {
    "block": 2,
    "sourceId": 49,
    "prompt": "CREATE, INSERT, GRANT және COMMIT командаларын тиісті SQL топтарына бөліп, қызметін түсіндіріңіз.",
    "answers": [
      "CREATE → DDL (кесте/БД құру); INSERT → DML (жаңа жол қосу); GRANT → DCL (пайдаланушыға құқық беру); COMMIT → TCL (транзакция өзгерістерін бекіту)."
    ]
  },
  {
    "block": 2,
    "sourceId": 50,
    "prompt": "DELETE, TRUNCATE және DROP командаларының айырмашылығын салыстырыңыз?",
    "answers": [
      "DELETE (DML) — WHERE шартымен нақты жолдарды өшіреді, ROLLBACK жасауға болады. TRUNCATE (DDL) — кестенің барлық жолдарын жылдам тазартады, құрылымын сақтайды. DROP (DDL) — кестені деректерімен және құрылымымен бірге толық жояды."
    ]
  },
  {
    "block": 2,
    "sourceId": 51,
    "prompt": "WHERE, GROUP BY және HAVING операторларының орындалу логикасын салыстырыңыз.",
    "answers": [
      "Алдымен WHERE жеке жолдарды сүзеді; содан кейін GROUP BY сүзілген жолдарды топтарға біріктіреді; соңында HAVING агрегаттық функциялар (COUNT, SUM) арқылы дайын топтарды сүзеді."
    ]
  },
  {
    "block": 2,
    "sourceId": 52,
    "prompt": "COUNT, SUM, AVG, MIN және MAX агрегаттық функцияларының қолданылуын түсіндіріңіз.",
    "answers": [
      "COUNT — жолдар санын есептейді; SUM — сандық мәндердің қосындысын; AVG — орташа мәнді; MIN — ең кіші мәнді; MAX — ең үлкен мәнді табады. Әдетте GROUP BY операторымен бірге қолданылады."
    ]
  },
  {
    "block": 2,
    "sourceId": 53,
    "prompt": "ACID қасиеттерін түсіндіріп, олардың маңызын талдаңыз.",
    "answers": [
      "Atomicity (Атомдық — бәрі немесе ештеңе), Consistency (Тұтастық — шектеулер сақталады), Isolation (Оқшаулану — параллель транзакциялар біріне-бірі кедергі жасамайды), Durability (Тұрақтылық — COMMIT-тен кейін деректер өшпейді). Банк және қаржы жүйелерінде сенімділікті қамтамасыз етеді."
    ]
  },
  {
    "block": 2,
    "sourceId": 54,
    "prompt": "COMMIT, ROLLBACK және SAVEPOINT қолданылатын жағдайларды салыстырыңыз.",
    "answers": [
      "COMMIT барлық операциялар сәтті өткенде нәтижені бекіту үшін; ROLLBACK қате кеткенде бүкіл транзакцияны болдырмау үшін; SAVEPOINT транзакция ішінде аралық нүкте қойып, қажет кезде тек сол нүктеге дейін (ROLLBACK TO) қайтару үшін қолданылады."
    ]
  },
  {
    "block": 2,
    "sourceId": 55,
    "prompt": "GRANT және REVOKE командаларының қызметін салыстырыңыз.",
    "answers": [
      "GRANT — пайдаланушыға немесе рөлге кестеге/көрініске белгілі бір құқықтарды (SELECT, INSERT, UPDATE) береді. REVOKE — бұрын берілген құқықтарды қайтарып алады."
    ]
  },
  {
    "block": 2,
    "sourceId": 56,
    "prompt": "Ең аз құқық беру принципінің деректер базасы қауіпсіздігіндегі маңызын талдаңыз.",
    "answers": [
      "Ең аз құқық беру принципі (Least Privilege) — пайдаланушыға тек өзінің қызметтік міндетін орындауға қажетті ең минималды құқықтарды ғана беру. Бұл деректердің кездейсоқ өшірілуін, ұрлануын және шабуыл залалын барынша азайтады."
    ]
  },
  {
    "block": 2,
    "sourceId": 57,
    "prompt": "Индекстің артықшылықтары мен кемшіліктерін талдаңыз.",
    "answers": [
      "Артықшылықтары: SELECT, WHERE, JOIN, ORDER BY сұраныстарын айтарлықтай жылдамдатады. Кемшіліктері: дискіде қосымша орын алады және деректерді өзгерту (INSERT, UPDATE, DELETE) кезінде индексті де жаңарту қажет болғандықтан жазу жылдамдығын баяулатады."
    ]
  },
  {
    "block": 2,
    "sourceId": 58,
    "prompt": "Сақталған процедура мен триггердің орындалу тәсілдерін салыстырыңыз.",
    "answers": [
      "Сақталған процедура бағдарламашы немесе қосымша тарапынан CALL командасымен қолмен/арнайы шақырылғанда ғана орындалады және параметр қабылдай алады. Триггер оқиғаға (BEFORE/AFTER INSERT, UPDATE, DELETE) байланысты ДҚБЖ тарапынан автоматты іске қосылады."
    ]
  },
  {
    "block": 2,
    "sourceId": 59,
    "prompt": "Реляциялық және NoSQL деректер базаларын салыстырыңыз.",
    "answers": [
      "Реляциялық ДБ (SQL) қатаң сұлбаға, кестелерге, JOIN-ға және ACID транзакцияларына сүйенеді. NoSQL ДБ икемді сұлбамен жұмыс істейді, үлкен көлемді құрылымдалмаған деректерді көлденең масштабтауға (sharding) және жоғары жылдамдыққа бейімделген."
    ]
  },
  {
    "block": 2,
    "sourceId": 60,
    "prompt": "Бұлттық және жергілікті ДҚБЖ-ның артықшылықтары мен тәуекелдерін талдаңыз.",
    "answers": [
      "Бұлттық ДҚБЖ: жылдам масштабтау, сервер күтімінсіз дайын инфрақұрылым; тәуекелі — интернетке тәуелділік, тұрақты төлем, деректерді сыртқы провайдерге сеніп тапсыру. Жергілікті (On-premise) ДҚБЖ: деректерге толық бақылау; тәуекелі — жабдық пен қолдау шығындары жоғары."
    ]
  },
  {
    "block": 3,
    "sourceId": 61,
    "prompt": "CREATE DATABASE University командасын жазыңыз. Students кестесін StudentID, LastName, FirstName, BirthDate, Phone, Address өрістерімен құрып, оған бес жазба енгізіңіз.",
    "answers": [
      "CREATE DATABASE University;\nUSE University;\n\nCREATE TABLE Students (\n  StudentID INT PRIMARY KEY AUTO_INCREMENT,\n  LastName VARCHAR(50) NOT NULL,\n  FirstName VARCHAR(50) NOT NULL,\n  BirthDate DATE,\n  Phone VARCHAR(20),\n  Address VARCHAR(150)\n);\n\nINSERT INTO Students (LastName, FirstName, BirthDate, Phone, Address) VALUES\n('Ахметов', 'Арман', '2005-03-14', '+77011112233', 'Алматы, Абай 10'),\n('Сәтова', 'Айдана', '2005-07-22', '+77022223344', 'Астана, Достық 5'),\n('Нұрланов', 'Бекзат', '2004-11-05', '+77053334455', 'Шымкент, Тәуке хан 12'),\n('Қасымова', 'Дана', '2006-01-19', '+77074445566', 'Алматы, Сәтбаев 22'),\n('Ермеков', 'Мадияр', '2005-09-30', '+77085556677', 'Қарағанды, Бұқар жырау 8');"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 62,
    "prompt": "Кітапхана деректер базасын құрып, Authors және Books кестелерінің құрылымын анықтаңыз; PRIMARY KEY және FOREIGN KEY арқылы байланыстыратын SQL кодын жазыңыз.",
    "answers": [
      "CREATE DATABASE LibraryDB;\nUSE LibraryDB;\n\nCREATE TABLE Authors (\n  AuthorID INT PRIMARY KEY AUTO_INCREMENT,\n  FullName VARCHAR(100) NOT NULL,\n  Country VARCHAR(50)\n);\n\nCREATE TABLE Books (\n  BookID INT PRIMARY KEY AUTO_INCREMENT,\n  Title VARCHAR(150) NOT NULL,\n  PublishYear INT,\n  AuthorID INT NOT NULL,\n  FOREIGN KEY (AuthorID) REFERENCES Authors(AuthorID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 63,
    "prompt": "Orders кестесін OrderID, CustomerName, OrderDate, TotalAmount өрістерімен құратын SQL сұранысын жазыңыз; деректер типтері мен шектеулерді дұрыс таңдаңыз.",
    "answers": [
      "CREATE TABLE Orders (\n  OrderID INT PRIMARY KEY AUTO_INCREMENT,\n  CustomerName VARCHAR(100) NOT NULL,\n  OrderDate DATE NOT NULL DEFAULT (CURRENT_DATE),\n  TotalAmount DECIMAL(10, 2) NOT NULL CHECK (TotalAmount >= 0)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 64,
    "prompt": "Products(ProductID, ProductName, Manufacturer, ProductCount, Price) кестесін құрып, INSERT INTO арқылы кемінде төрт тауар енгізіңіз.",
    "answers": [
      "CREATE TABLE Products (\n  ProductID INT PRIMARY KEY AUTO_INCREMENT,\n  ProductName VARCHAR(100) NOT NULL,\n  Manufacturer VARCHAR(80) NOT NULL,\n  ProductCount INT DEFAULT 0 CHECK (ProductCount >= 0),\n  Price DECIMAL(10, 2) NOT NULL CHECK (Price > 0)\n);\n\nINSERT INTO Products (ProductName, Manufacturer, ProductCount, Price) VALUES\n('Ноутбук IdeaPad', 'Lenovo', 12, 320000.00),\n('Смартфон Galaxy A55', 'Samsung', 25, 195000.00),\n('Монитор UltraSharp', 'Dell', 8, 145000.00),\n('Пернетақта K380', 'Logitech', 40, 24000.00);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 65,
    "prompt": "Flights(FlightID, FlightNumber, DepartureCity, ArrivalCity, DepartureTime) және Passengers(PassengerID, FullName, FlightID) кестелерін құрып, FOREIGN KEY байланысын орнатыңыз.",
    "answers": [
      "CREATE TABLE Flights (\n  FlightID INT PRIMARY KEY AUTO_INCREMENT,\n  FlightNumber VARCHAR(20) NOT NULL UNIQUE,\n  DepartureCity VARCHAR(60) NOT NULL,\n  ArrivalCity VARCHAR(60) NOT NULL,\n  DepartureTime DATETIME NOT NULL\n);\n\nCREATE TABLE Passengers (\n  PassengerID INT PRIMARY KEY AUTO_INCREMENT,\n  FullName VARCHAR(100) NOT NULL,\n  FlightID INT NOT NULL,\n  FOREIGN KEY (FlightID) REFERENCES Flights(FlightID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 66,
    "prompt": "Schedule кестесін ScheduleID, GroupName, SubjectName, TeacherName, LessonDate, Room өрістерімен құрыңыз және сабақ күні бойынша іздеуді жылдамдататын индекс жасаңыз.",
    "answers": [
      "CREATE TABLE Schedule (\n  ScheduleID INT PRIMARY KEY AUTO_INCREMENT,\n  GroupName VARCHAR(30) NOT NULL,\n  SubjectName VARCHAR(100) NOT NULL,\n  TeacherName VARCHAR(80) NOT NULL,\n  LessonDate DATE NOT NULL,\n  Room VARCHAR(20) NOT NULL\n);\n\nCREATE INDEX idx_schedule_date ON Schedule(LessonDate);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 67,
    "prompt": "FamilyMembers(MemberID, FullName, ParentID, BirthDate) кестесі арқылы иерархиялық байланысты көрсететін SQL кодын жазыңыз; ParentID сол кестенің MemberID өрісіне сілтеме жасасын.",
    "answers": [
      "CREATE TABLE FamilyMembers (\n  MemberID INT PRIMARY KEY AUTO_INCREMENT,\n  FullName VARCHAR(100) NOT NULL,\n  ParentID INT NULL,\n  BirthDate DATE,\n  FOREIGN KEY (ParentID) REFERENCES FamilyMembers(MemberID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 68,
    "prompt": "Иерархиялық санаттарды сақтау үшін Categories(CategoryID, CategoryName, ParentCategoryID) кестесін құрып, үш деңгейлі санаттарға INSERT мысалын жазыңыз.",
    "answers": [
      "CREATE TABLE Categories (\n  CategoryID INT PRIMARY KEY,\n  CategoryName VARCHAR(100) NOT NULL,\n  ParentCategoryID INT NULL,\n  FOREIGN KEY (ParentCategoryID) REFERENCES Categories(CategoryID)\n);\n\nINSERT INTO Categories (CategoryID, CategoryName, ParentCategoryID) VALUES\n(1, 'Электроника', NULL),          -- 1-деңгей\n(2, 'Компьютерлер', 1),            -- 2-деңгей\n(3, 'Ноутбуктер', 2);              -- 3-деңгей"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 69,
    "prompt": "Customers(CustomerID, CustomerName) және Orders(OrderID, CustomerID, TotalAmount) кестелерін құрып, CustomerID арқылы бірден - көпке байланысын орнатыңыз.",
    "answers": [
      "CREATE TABLE Customers (\n  CustomerID INT PRIMARY KEY AUTO_INCREMENT,\n  CustomerName VARCHAR(100) NOT NULL\n);\n\nCREATE TABLE Orders (\n  OrderID INT PRIMARY KEY AUTO_INCREMENT,\n  CustomerID INT NOT NULL,\n  TotalAmount DECIMAL(10, 2) NOT NULL,\n  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 70,
    "prompt": "Products кестесін ProductID бастапқы кілтімен құрып, ProductName үшін UNIQUE, Price үшін CHECK және ManufacturerID үшін FOREIGN KEY шектеулерін жазыңыз.",
    "answers": [
      "CREATE TABLE Products (\n  ProductID INT PRIMARY KEY AUTO_INCREMENT,\n  ProductName VARCHAR(100) NOT NULL UNIQUE,\n  Price DECIMAL(10, 2) NOT NULL CHECK (Price > 0),\n  ManufacturerID INT NOT NULL,\n  FOREIGN KEY (ManufacturerID) REFERENCES Manufacturers(ManufacturerID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 71,
    "prompt": "EMPLOYEES кестесінен Petrov Alex қызметкерін өшіретін DELETE сұранысын және өшіруден кейінгі нәтижені тексеретін SELECT сұранысын жазыңыз.",
    "answers": [
      "DELETE FROM EMPLOYEES\nWHERE LASTNAME = 'Petrov' AND FIRSTNAME = 'Alex';\n\nSELECT * FROM EMPLOYEES;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 72,
    "prompt": "EMPLOYEES кестесінен жалақысы 230000-нан жоғары programmer қызметкерлерінің аты, тегі және жалақысын шығаратын SELECT сұранысын жазыңыз.",
    "answers": [
      "SELECT FIRSTNAME, LASTNAME, SALARY\nFROM EMPLOYEES\nWHERE POSITION = 'programmer' AND SALARY > 230000;\n-- Нәтиже: James Smith (261452.11)"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 73,
    "prompt": "Университет пәндік облысы үшін Students, Groups, Teachers, Subjects және Grades кестелерін құратын SQL кодын жазыңыз; кілттер мен байланыстарды көрсетіңіз.",
    "answers": [
      "CREATE TABLE Groups (\n  GroupID INT PRIMARY KEY AUTO_INCREMENT,\n  GroupName VARCHAR(30) NOT NULL UNIQUE\n);\n\nCREATE TABLE Students (\n  StudentID INT PRIMARY KEY AUTO_INCREMENT,\n  FullName VARCHAR(100) NOT NULL,\n  GroupID INT NOT NULL,\n  FOREIGN KEY (GroupID) REFERENCES Groups(GroupID)\n);\n\nCREATE TABLE Teachers (\n  TeacherID INT PRIMARY KEY AUTO_INCREMENT,\n  FullName VARCHAR(100) NOT NULL\n);\n\nCREATE TABLE Subjects (\n  SubjectID INT PRIMARY KEY AUTO_INCREMENT,\n  SubjectName VARCHAR(100) NOT NULL,\n  TeacherID INT NOT NULL,\n  FOREIGN KEY (TeacherID) REFERENCES Teachers(TeacherID)\n);\n\nCREATE TABLE Grades (\n  GradeID INT PRIMARY KEY AUTO_INCREMENT,\n  StudentID INT NOT NULL,\n  SubjectID INT NOT NULL,\n  Score INT CHECK (Score BETWEEN 0 AND 100),\n  FOREIGN KEY (StudentID) REFERENCES Students(StudentID),\n  FOREIGN KEY (SubjectID) REFERENCES Subjects(SubjectID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 74,
    "prompt": "Интернет-дүкен үшін Customers, Products, Orders және OrderItems кестелерін құратын SQL кодын жазыңыз; M:N байланысты OrderItems арқылы жүзеге асырыңыз.",
    "answers": [
      "CREATE TABLE Customers (\n  CustomerID INT PRIMARY KEY AUTO_INCREMENT,\n  FullName VARCHAR(100) NOT NULL\n);\n\nCREATE TABLE Products (\n  ProductID INT PRIMARY KEY AUTO_INCREMENT,\n  ProductName VARCHAR(100) NOT NULL,\n  Price DECIMAL(10, 2) NOT NULL\n);\n\nCREATE TABLE Orders (\n  OrderID INT PRIMARY KEY AUTO_INCREMENT,\n  CustomerID INT NOT NULL,\n  OrderDate DATE NOT NULL,\n  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)\n);\n\nCREATE TABLE OrderItems (\n  OrderID INT NOT NULL,\n  ProductID INT NOT NULL,\n  Quantity INT NOT NULL CHECK (Quantity > 0),\n  PRIMARY KEY (OrderID, ProductID),\n  FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),\n  FOREIGN KEY (ProductID) REFERENCES Products(ProductID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 75,
    "prompt": "OrderData(OrderID, CustomerName, CustomerPhone, ProductID, ProductName, Price, Quantity) кестесін 3ҚФ-қа дейін бөліп, алынған кестелердің CREATE TABLE кодын жазыңыз.",
    "answers": [
      "CREATE TABLE Customers (\n  CustomerID INT PRIMARY KEY AUTO_INCREMENT,\n  CustomerName VARCHAR(100) NOT NULL,\n  CustomerPhone VARCHAR(20) NOT NULL\n);\n\nCREATE TABLE Products (\n  ProductID INT PRIMARY KEY,\n  ProductName VARCHAR(100) NOT NULL,\n  Price DECIMAL(10, 2) NOT NULL\n);\n\nCREATE TABLE Orders (\n  OrderID INT PRIMARY KEY,\n  CustomerID INT NOT NULL,\n  FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID)\n);\n\nCREATE TABLE OrderDetails (\n  OrderID INT NOT NULL,\n  ProductID INT NOT NULL,\n  Quantity INT NOT NULL,\n  PRIMARY KEY (OrderID, ProductID),\n  FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),\n  FOREIGN KEY (ProductID) REFERENCES Products(ProductID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 76,
    "prompt": "StudentCourse(StudentID, StudentName, GroupName, CourseID, CourseName, TeacherName) кестесін 3ҚФ-қа келтіріп, жаңа кестелер мен сыртқы кілттердің SQL кодын жазыңыз.",
    "answers": [
      "CREATE TABLE Groups (\n  GroupID INT PRIMARY KEY AUTO_INCREMENT,\n  GroupName VARCHAR(30) NOT NULL\n);\n\nCREATE TABLE Students (\n  StudentID INT PRIMARY KEY,\n  StudentName VARCHAR(100) NOT NULL,\n  GroupID INT NOT NULL,\n  FOREIGN KEY (GroupID) REFERENCES Groups(GroupID)\n);\n\nCREATE TABLE Teachers (\n  TeacherID INT PRIMARY KEY AUTO_INCREMENT,\n  TeacherName VARCHAR(100) NOT NULL\n);\n\nCREATE TABLE Courses (\n  CourseID INT PRIMARY KEY,\n  CourseName VARCHAR(100) NOT NULL,\n  TeacherID INT NOT NULL,\n  FOREIGN KEY (TeacherID) REFERENCES Teachers(TeacherID)\n);\n\nCREATE TABLE Enrollments (\n  StudentID INT NOT NULL,\n  CourseID INT NOT NULL,\n  PRIMARY KEY (StudentID, CourseID),\n  FOREIGN KEY (StudentID) REFERENCES Students(StudentID),\n  FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)\n);"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 77,
    "prompt": "Orders кестесінің CustomerID және OrderDate бағандарына құрамдас индекс құрыңыз. Осы индексті пайдаланатын SELECT сұранысын жазыңыз.",
    "answers": [
      "CREATE INDEX idx_orders_customer_date ON Orders(CustomerID, OrderDate);\n\nSELECT OrderID, CustomerID, OrderDate, TotalAmount\nFROM Orders\nWHERE CustomerID = 10 AND OrderDate >= '2026-01-01';"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 78,
    "prompt": "Products кестесінің Manufacturer және Price бағандары бойынша сұранысты жылдамдататын индекс құрып, EXPLAIN арқылы тексеру командасын жазыңыз.",
    "answers": [
      "CREATE INDEX idx_products_mfg_price ON Products(Manufacturer, Price);\n\nEXPLAIN SELECT ProductName, Price\nFROM Products\nWHERE Manufacturer = 'Samsung' AND Price < 250000;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 79,
    "prompt": "Products кестесін құрып, төрт жазба енгізіңіз; бір тауардың бағасын UPDATE арқылы өзгертіп, бір тауарды DELETE арқылы өшіріңіз.",
    "answers": [
      "CREATE TABLE Products (\n  ProductID INT PRIMARY KEY AUTO_INCREMENT,\n  ProductName VARCHAR(100) NOT NULL,\n  Price DECIMAL(10, 2) NOT NULL\n);\n\nINSERT INTO Products (ProductName, Price) VALUES\n('Тауар 1', 1000), ('Тауар 2', 2000), ('Тауар 3', 3000), ('Тауар 4', 4000);\n\nUPDATE Products SET Price = 2500 WHERE ProductID = 2;\nDELETE FROM Products WHERE ProductID = 4;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 80,
    "prompt": "Customers кестесін құрып, customer_operator пайдаланушысына SELECT және INSERT құқықтарын GRANT арқылы беріңіз, кейін INSERT құқығын REVOKE арқылы қайтарып алыңыз.",
    "answers": [
      "CREATE TABLE Customers (\n  CustomerID INT PRIMARY KEY AUTO_INCREMENT,\n  CustomerName VARCHAR(100) NOT NULL\n);\n\nGRANT SELECT, INSERT ON Customers TO 'customer_operator'@'localhost';\nREVOKE INSERT ON Customers FROM 'customer_operator'@'localhost';"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 81,
    "prompt": "EMPLOYEES кестесіндегі Programmer қызметкерлерінің жалақысын 10 пайызға арттыратын UPDATE сұранысын жазыңыз және жаңартылған жолдарды шығарыңыз.",
    "answers": [
      "UPDATE EMPLOYEES\nSET SALARY = SALARY * 1.10\nWHERE POSITION = 'programmer';\n\nSELECT * FROM EMPLOYEES\nWHERE POSITION = 'programmer';"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 82,
    "prompt": "BOOK кестесінен бағасы 500-ден төмен немесе 600-ден жоғары және барлық даналарының жалпы құны кемінде 5000 болатын кітаптарды шығаратын SELECT сұранысын жазыңыз.",
    "answers": [
      "SELECT title, author, price, amount, (price * amount) AS total_cost\nFROM BOOK\nWHERE (price < 500 OR price > 600)\n  AND (price * amount) >= 5000;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 83,
    "prompt": "Accounts(AccountID, Balance) кестесінде бір шоттан екіншісіне ақша аударуға арналған START TRANSACTION, екі UPDATE, COMMIT және қате жағдайындағы ROLLBACK командаларын жазыңыз.",
    "answers": [
      "START TRANSACTION;\n\nUPDATE Accounts SET Balance = Balance - 10000 WHERE AccountID = 1;\nUPDATE Accounts SET Balance = Balance + 10000 WHERE AccountID = 2;\n\n-- Сәтті болса:\nCOMMIT;\n-- Қате немесе қаражат жетпеген жағдайда:\n-- ROLLBACK;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 84,
    "prompt": "Orders және Products кестелерінде тапсырыс қосу мен қойма қалдығын азайтуды бір транзакцияда орындайтын SQL сценарийін жазыңыз; SAVEPOINT қолданыңыз.",
    "answers": [
      "START TRANSACTION;\n\nINSERT INTO Orders (CustomerID, OrderDate, TotalAmount)\nVALUES (1, CURRENT_DATE, 50000);\n\nSAVEPOINT after_order;\n\nUPDATE Products\nSET ProductCount = ProductCount - 2\nWHERE ProductID = 3 AND ProductCount >= 2;\n\n-- Қалдық жетпесе: ROLLBACK TO after_order;\nCOMMIT;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 85,
    "prompt": "db_operator рөлін құрып, оған Products кестесіне SELECT, INSERT және UPDATE құқықтарын беретін SQL командаларын жазыңыз.",
    "answers": [
      "CREATE ROLE db_operator;\n\nGRANT SELECT, INSERT, UPDATE ON Products TO db_operator;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 86,
    "prompt": "analyst пайдаланушысын құрып, оған SalesView көрінісін ғана оқу құқығын беріңіз; негізгі Sales кестесіне тікелей қолжетімділікті шектеңіз.",
    "answers": [
      "CREATE USER 'analyst'@'localhost' IDENTIFIED BY 'StrongPass123!';\n\nGRANT SELECT ON SalesView TO 'analyst'@'localhost';\nREVOKE ALL PRIVILEGES ON Sales FROM 'analyst'@'localhost';"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 87,
    "prompt": "Products кестесі негізінде өндіруші атауы, өнім атауы және бағасын көрсететін ProductOverview VIEW құрыңыз; көріністен бағасы 100000-нан жоғары өнімдерді шығарыңыз.",
    "answers": [
      "CREATE VIEW ProductOverview AS\nSELECT Manufacturer, ProductName, Price\nFROM Products;\n\nSELECT * FROM ProductOverview\nWHERE Price > 100000;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 88,
    "prompt": "Orders кестесіне жаңа тапсырыс қосатын AddOrder сақталған процедурасын және Employees кестесіндегі UPDATE әрекетін EmployeeLogs кестесіне жазатын AFTER UPDATE триггерін жазыңыз.",
    "answers": [
      "DELIMITER //\nCREATE PROCEDURE AddOrder(IN p_cust INT, IN p_total DECIMAL(10,2))\nBEGIN\n  INSERT INTO Orders (CustomerID, OrderDate, TotalAmount)\n  VALUES (p_cust, CURRENT_DATE, p_total);\nEND //\n\nCREATE TRIGGER trg_emp_update\nAFTER UPDATE ON Employees\nFOR EACH ROW\nBEGIN\n  INSERT INTO EmployeeLogs (EmployeeID, OldSalary, NewSalary, ChangedAt)\n  VALUES (NEW.ID_EMPLOYEE, OLD.SALARY, NEW.SALARY, NOW());\nEND //\nDELIMITER ;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 89,
    "prompt": "BOOK кестесінен әр автор бойынша әртүрлі кітаптар санын, жалпы дана санын, минималды, максималды және орташа бағаны шығаратын GROUP BY сұранысын жазыңыз.",
    "answers": [
      "SELECT\n  author,\n  COUNT(DISTINCT title) AS books_count,\n  SUM(amount) AS total_amount,\n  MIN(price) AS min_price,\n  MAX(price) AS max_price,\n  ROUND(AVG(price), 2) AS avg_price\nFROM BOOK\nGROUP BY author;"
    ],
    "isCode": true
  },
  {
    "block": 3,
    "sourceId": 90,
    "prompt": "Products, Customers, Orders және OrderItems кестелерін INNER JOIN арқылы қосып, клиент, тауар, саны және тапсырыс сомасын шығаратын; сатып алынбаған өнімдерді LEFT JOIN арқылы жеке көрсететін SQL сұранысын жазыңыз.",
    "answers": [
      "-- 1) Сатып алынған тапсырыстар (INNER JOIN)\nSELECT c.CustomerName, p.ProductName, oi.Quantity,\n       (oi.Quantity * p.Price) AS OrderSum\nFROM Orders o\nINNER JOIN Customers c ON o.CustomerID = c.CustomerID\nINNER JOIN OrderItems oi ON o.OrderID = oi.OrderID\nINNER JOIN Products p ON oi.ProductID = p.ProductID;\n\n-- 2) Сатып алынбаған өнімдер (LEFT JOIN)\nSELECT p.ProductID, p.ProductName\nFROM Products p\nLEFT JOIN OrderItems oi ON p.ProductID = oi.ProductID\nWHERE oi.OrderID IS NULL;"
    ],
    "isCode": true
  }
];

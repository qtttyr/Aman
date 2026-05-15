src/
├── api/                    # Настройка axios/fetch и эндпоинты
│   ├── axios.ts
│   └── endpoints.ts
├── assets/                 # Глобальные стили, изображения, шрифты
├── components/
│   ├── ui/                 # Компоненты shadcn (button, card, alert и т.д.)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── alert.tsx
│   │   └── ...
│   ├── layout/             # Обертки страниц
│   │   ├── Navbar.tsx      # Нижняя навигация (Mobile First)
│   │   ├── Header.tsx      # Статус сети и профиль
│   │   └── RedModeLayout.tsx
│   ├── features/           # Специфичные блоки Aman
│   │   ├── map/
│   │   │   ├── MapCanvas.tsx
│   │   │   └── MapControls.tsx
│   │   ├── ai/
│   │   │   └── RiskIndicator.tsx
│   │   ├── p2p/
│   │   │   ├── PeerStatus.tsx
│   │   │   └── SignalStrength.tsx
│   │   └── academy/
│   │       ├── CourseCard.tsx
│   │       └── Checklist.tsx
│   └── shared/             # Общие компоненты (Loader, ErrorBoundary)
├── hooks/                  # Кастомные хуки
│   ├── useP2P.ts           # Вся логика PeerJS
│   ├── useOfflineDB.ts     # Работа с IndexedDB
│   ├── useWeather.ts       # Получение данных с бэкенда
│   └── useSensors.ts       # Свет (фонарик) и звук (SOS)
├── lib/                    # Утилиты и конфиги
│   ├── utils.ts            # Для shadcn (cn helper)
│   ├── db.ts               # Инициализация Dexie.js (IndexedDB)
│   └── peer-config.ts
├── pages/                  # Страницы-контейнеры
│   ├── Dashboard.tsx       # Главная: сводка рисков
│   ├── Map.tsx             # Полноэкранная карта
│   ├── Academy.tsx         # Список туториалов
│   ├── GuideDetail.tsx     # Конкретная инструкция
│   ├── Chat.tsx            # Интерфейс с Gemini/Llama
│   └── SOS.tsx             # Экран "Красный режим"
├── store/                  # Zustand сторы
│   ├── useAppStore.ts      # Глобальный стейт (UI, темы)
│   ├── useUserStore.ts     # Координаты, состояние здоровья
│   └── useSyncStore.ts     # Очередь оффлайн-задач
├── types/                  # TypeScript интерфейсы
│   ├── api.d.ts
│   └── survival.d.ts
├── App.tsx                 # Роутинг и провайдеры
└── main.tsx
└── App.css

aman-backend/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── weather.py    # Роуты для получения прогнозов
│   │   │   │   ├── ai.py         # Роуты для Gemini/Llama
│   │   │   │   └── sos.py        # Прием и обработка SOS-пакетов
│   │   │   └── api.py            # Объединение всех роутов
│   ├── core/
│   │   ├── config.py             # Настройки (Pydantic Settings)
│   │   ├── security.py           # Настройка CORS и API ключей
│   │   └── constants.py          # Пороги рисков для AI
│   ├── models/
│   │   └── schemas.py            # Pydantic модели для запросов/ответов
│   ├── services/
│   │   ├── ai_engine.py          # Логика фоллбэка (Gemini -> Llama)
│   │   ├── weather_service.py    # Интеграция с Open-Meteo
│   │   └── satellite.py          # (Optional) Работа с NASA API
│   ├── utils/
│   │   └── logger.py             # Логирование инцидентов
│   └── main.py                   # Точка входа FastAPI
├── tests/                        # Юнит-тесты для AI логики
├── .env                          # API ключи (GEMINI_API_KEY, и т.д.)
├── Dockerfile
└── requirements.txt

'use strict';
const $=id=>document.getElementById(id);
const abbreviations={tenebrion:'ТН',america:'ЕА',arcadia:'АР',forge:'FG',rakshasy:'РК',ekvatornaya:'ЭС',jamahiriya:'ДН',shumery:'МР',quiet_harbor:'ТГ',australia:'АП',whitezone:'БЗ',abyss:'ОБ',nusantara:'НУ',independent:'НЗ'};
const order=Object.keys(abbreviations),F=order.map(k=>{const f=(window.FACTIONS_INFO||[]).find(x=>x.key===k);return {key:k,name:f?f.name:(k==='independent'?'Независимые':k),c:f?f.col:'#91a4b8',short:abbreviations[k]}});
const categories={politics:['Политика','M2 9L12 3l10 6M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 21h18'],war:['Военные события','M4 3l6 2 10 10-4 4L6 9zM3 21l7-7M20 3l-6 2-3 3M17 14l4 4M3 17l4 4'],meta:['Мета-феномены','M13 2L4 14h7l-1 8 10-13h-7z'],religion:['Религия','M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1zM12 5v15'],relations:['Отношения','M12 21S2 14 2 8a5 5 0 0110-1 5 5 0 0110 1c0 6-10 13-10 13z'],bio:['Биография','M12 3a4 4 0 100 8 4 4 0 000-8M4 22v-3a8 7 0 0116 0v3'],science:['Наука и технологии','M9 2h6M10 2v7L4 20q0 2 2 2h12q2 0 2-2L14 9V2M7 15h10'],economy:['Экономика','M3 6a9 3 0 1018 0 9 3 0 10-18 0M3 6v6a9 3 0 0018 0V6M3 12v6a9 3 0 0018 0v-6'],society:['Общество','M8 3a4 4 0 100 8 4 4 0 000-8M2 21v-3a6 6 0 0112 0v3M16 4a3 3 0 010 6M17 14q5 0 5 7'],culture:['Культура','M3 4l8 2-1 10q-4 5-7 0zM13 5l8-2v13q-4 5-8 0z'],disaster:['Катастрофы','M12 3L2 21h20zM12 9v5M12 17v1'],infra:['Инфраструктура','M3 22V7h8v15M11 22V2h10v20M6 10h2M6 14h2M14 6h4M14 10h4M14 14h4M14 18h4'],crime:['Преступления','M3 10a9 8 0 1118 0c0 4-2 5-4 6v5H7v-5c-2-1-4-2-4-6zM7 10h2M15 10h2M10 17v4M14 17v4'],other:['Прочее','M12 2a10 10 0 100 20 10 10 0 000-20M12 11v2']};
const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>';
const approved=[
  {
    "id": "DW-0032",
    "date": "1975-02-12",
    "f": "arcadia",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Элиаса Дорна",
    "desc": "Элиас появляется на свет в неблагополучной рабочей семье, живущей в бедном портовом квартале Гамбурга. Семья не обладает ни средствами, ни влиятельными связями.",
    "place": "Гамбург, ФРГ",
    "participants": [
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0008",
    "date": "1978-07-04",
    "f": "america",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Деймона Мура",
    "desc": "Единственный ребёнок в состоятельной семье предпринимателей, чьи интересы сосредоточены в промышленности и финансах. Семейное состояние позволяет Деймону получить престижное образование.",
    "place": "Бостон, штат Массачусетс, США",
    "participants": [
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0031",
    "date": "1987-11-13",
    "f": "arcadia",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Курта Вистнера",
    "desc": "Курт рождается в семье учёных, где интеллектуальные достижения и образование ценятся выше эмоциональной близости.",
    "place": "Мюнхен, ФРГ",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0052",
    "date": "1990-01-15",
    "f": "tenebrion",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Артура Остермана",
    "desc": "Артур рождается в благополучной семье среднего достатка, в которой большое значение придают уважению к закону и порядку.",
    "place": "Вена, Австрия",
    "participants": [
      {
        "name": "Артур Остерман",
        "href": "../characters/#%D0%B0%D1%80%D1%82%D1%83%D1%80-%D0%BE%D1%81%D1%82%D0%B5%D1%80%D0%BC%D0%B0%D0%BD",
        "img": "../data/images/characters/arthur-osterman-portrait-web.webp"
      }
    ]
  },
  {
    "id": "birth-julian",
    "date": "1990-01-22",
    "f": "arcadia",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Юлиана Грея",
    "desc": "Юлиан растёт в благополучной семье инженера и получает хорошее воспитание. Выбор военной службы становится его собственным решением.",
    "place": "Портсмут, графство Хэмпшир, Великобритания",
    "participants": [
      {
        "name": "Юлиан Грей",
        "href": "../characters/#%D1%8E%D0%BB%D0%B8%D0%B0%D0%BD-%D0%B3%D1%80%D0%B5%D0%B9",
        "img": "../data/images/characters/julian-grey-portrait-web.webp"
      }
    ]
  },
  {
    "id": "birth-adrian",
    "date": "1993-07-04",
    "f": "america",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Адриана Гилберта",
    "desc": "Адриан рождается в семье среднего достатка, принадлежащей к военной династии.",
    "place": "Аннаполис, штат Мэриленд, США",
    "participants": [
      {
        "name": "Адриан Гилберт",
        "href": "../characters/#%D0%B0%D0%B4%D1%80%D0%B8%D0%B0%D0%BD-%D0%B3%D0%B8%D0%BB%D0%B1%D0%B5%D1%80%D1%82",
        "img": "../data/images/characters/adrian-gilbert-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0033",
    "date": "1994-02-09",
    "f": "independent",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Вильгельма Риверса",
    "desc": "Вильгельм рождается в благополучной семье школьных учителей. В его воспитании важное место занимают самостоятельность мышления, чувство справедливости и уважение к человеческому достоинству.",
    "place": "Вена, Австрия",
    "participants": [
      {
        "name": "Вильгельм Риверс",
        "href": "../characters/#%D0%B2%D0%B8%D0%BB%D1%8C%D0%B3%D0%B5%D0%BB%D1%8C%D0%BC-%D1%80%D0%B8%D0%B2%D0%B5%D1%80%D1%81",
        "img": "../data/images/characters/vilgelm-rivers-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0043",
    "date": "1994-03-01",
    "f": "rakshasy",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Дариана Сореля",
    "desc": "Единственный сын состоятельной французской семьи растёт в достатке, окружённый вниманием родителей, которые потакают его желаниям.",
    "place": "Марсель, Франция",
    "participants": [
      {
        "name": "Дариан Сорель",
        "href": "../characters/#%D0%B4%D0%B0%D1%80%D0%B8%D0%B0%D0%BD-%D1%81%D0%BE%D1%80%D0%B5%D0%BB%D1%8C",
        "img": "../data/images/characters/darian-sorel-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0015",
    "date": "1994-11-13",
    "f": "whitezone",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Златана Стефанова",
    "desc": "Златан Стефанов, известный под именем Маро, рождается в семье болгарских эмигрантов. Семья живёт скромно, но стабильно.",
    "place": "Чикаго, штат Иллинойс, США",
    "participants": [
      {
        "name": "Маро",
        "href": "../characters/#%D0%BC%D0%B0%D1%80%D0%BE",
        "img": "../data/images/characters/maro-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0044",
    "date": "1998-10-13",
    "f": "rakshasy",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Амели Бертран",
    "desc": "Девочка рождается в бедной крестьянской семье. Её настоящее имя неизвестно; Амели Бертран — французский псевдоним.",
    "place": "Бэкани, жудец Васлуй, Румыния",
    "participants": [
      {
        "name": "Амели Бертран",
        "href": "../characters/#%D0%B0%D0%BC%D0%B5%D0%BB%D0%B8-%D0%B1%D0%B5%D1%80%D1%82%D1%80%D0%B0%D0%BD",
        "img": "../data/images/characters/amelie-bertrand-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0001",
    "date": "1999-12-12",
    "f": "tenebrion",
    "cat": "meta",
    "rank": 5,
    "title": "Рождение Натали Рут",
    "desc": "Рождение Натали сопровождается глобальным мета-всплеском. Само явление остаётся незамеченным современниками.",
    "place": "Бакспорт, штат Мэн, США",
    "secondary": "bio",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0007",
    "date": "2001-08-08",
    "f": "america",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Нимфеи Эленис",
    "desc": "Нимфея рождается в скромной греческой семье. Родители любят дочь, хотя не располагают значительными средствами или влиянием.",
    "place": "Салоники, Греция",
    "participants": [
      {
        "name": "Нимфея Эленис",
        "href": "../characters/#%D0%BD%D0%B8%D0%BC%D1%84%D0%B5%D1%8F-%D1%8D%D0%BB%D0%B5%D0%BD%D0%B8%D1%81",
        "img": "../data/images/characters/nymphea-elenis-portrait-web.jpg"
      }
    ]
  },
  {
    "id": "DW-0045",
    "date": "2002-12-25",
    "f": "rakshasy",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Валентины Блажек",
    "desc": "Валентина рождается в семье служащих среднего достатка. Её детство до проявления мета-способностей проходит без особых потрясений.",
    "place": "Прага, Чехия",
    "participants": [
      {
        "name": "Валентина Блажек",
        "href": "../characters/#%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%B8%D0%BD%D0%B0-%D0%B1%D0%BB%D0%B0%D0%B6%D0%B5%D0%BA",
        "img": "../data/images/characters/valentina-blazhek-portrait-web.webp"
      }
    ]
  },
  {
    "id": "birth-twins",
    "date": "2004-06-12",
    "f": "independent",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение сестёр Спасских",
    "desc": "Лилия и Ульяна рождаются в обеспеченной московской семье. Их отец занимается предпринимательством, мать работает архитектором. Первые проявления мета-способностей обеих сестёр наблюдаются уже в раннем детстве.",
    "place": "Москва, Россия",
    "participants": [
      {
        "name": "Лилия Спасская",
        "href": "../characters/#%D0%BB%D0%B8%D0%BB%D0%B8%D1%8F-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/liliya-spasskaya-portrait-web.webp"
      },
      {
        "name": "Ульяна Спасская",
        "href": "../characters/#%D1%83%D0%BB%D1%8C%D1%8F%D0%BD%D0%B0-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/ulyana-spasskaya-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0010",
    "date": "2007-06-01",
    "f": "america",
    "cat": "politics",
    "rank": 4,
    "title": "Создание «Крыла нового дня»",
    "desc": "Узнав о существовании мета-людей через деловые связи семьи, Деймон Мур создаёт закрытую организацию в семейном поместье. Её деятельность сосредоточена на поиске, изучении и подготовке юных мета-людей. Проект финансируется семейным капиталом и сохраняется в тайне.",
    "place": "Ленокс, штат Массачусетс, США",
    "secondary": "meta",
    "participants": [
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0026",
    "date": "2009-09-01",
    "f": "america",
    "cat": "bio",
    "rank": 3,
    "title": "Вступление Нимфеи в «Крыло нового дня»",
    "desc": "Родители восьмилетней Нимфеи добровольно отправляют дочь в организацию Деймона Мура. Девочка уже начинает использовать способность воспринимать эмоции окружающих, чтобы влиять на отношения со сверстниками и наставниками.",
    "place": "Ленокс, штат Массачусетс, США",
    "participants": [
      {
        "name": "Нимфея Эленис",
        "href": "../characters/#%D0%BD%D0%B8%D0%BC%D1%84%D0%B5%D1%8F-%D1%8D%D0%BB%D0%B5%D0%BD%D0%B8%D1%81",
        "img": "../data/images/characters/nymphea-elenis-portrait-web.jpg"
      }
    ]
  },
  {
    "id": "DW-0034",
    "date": "2009-09-17",
    "f": "arcadia",
    "cat": "science",
    "rank": 4,
    "title": "Начало исследований физических аномалий Вистнером",
    "desc": "Курт Вистнер приступает к систематическому исследованию неизвестных физических аномалий. На этом этапе природа наблюдаемых явлений ещё не установлена и их связь с мета-людьми остаётся невыясненной.",
    "place": "Мюнхен, Германия",
    "secondary": "meta",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0037",
    "date": "2012-11-19",
    "f": "arcadia",
    "cat": "science",
    "rank": 4,
    "title": "Начало сотрудничества Вистнера и Дорна",
    "desc": "Получив от информаторов сведения о существовании людей со сверхъестественными способностями, Элиас Дорн выходит на Курта Вистнера и предлагает финансирование его исследований. Дорном движут соображения безопасности, сохранения порядка и возможность получить преимущество благодаря результатам работы учёного.",
    "place": "Мюнхен, Германия",
    "secondary": "politics",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      },
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0038",
    "date": "2013-06-03",
    "f": "arcadia",
    "cat": "science",
    "rank": 4,
    "title": "Открытие исследовательского комплекса Вистнера",
    "desc": "При финансовой поддержке Элиаса Дорна Курт Вистнер открывает частный исследовательский комплекс, действующий под видом медицинского центра. Он не подчиняется государственным учреждениям. Первоначально мета-люди участвуют в исследованиях добровольно.",
    "place": "Грац, Австрия",
    "secondary": "meta",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      },
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0046",
    "date": "2014-07-14",
    "f": "rakshasy",
    "cat": "bio",
    "rank": 2,
    "title": "Рождение Эмиля Гранта",
    "desc": "Эмиль рождается в обычной благополучной датской семье.",
    "place": "Копенгаген, Дания",
    "participants": [
      {
        "name": "Эмиль Грант",
        "href": "../characters/#%D1%8D%D0%BC%D0%B8%D0%BB%D1%8C-%D0%B3%D1%80%D0%B0%D0%BD%D1%82",
        "img": "../data/images/characters/emil-grant-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0039",
    "date": "2015-09-18",
    "f": "arcadia",
    "cat": "science",
    "rank": 4,
    "title": "Испытание первого нейронного блокиратора",
    "desc": "В исследовательском комплексе Вистнера успешно испытывают первый нейронный блокиратор, позволяющий подавлять мета-способности. Появление этой технологии создаёт возможность принудительного содержания мета-людей.\n\nПосле успешного испытания Курт Вистнер и Элиас Дорн налаживают негласное сотрудничество с отдельными представителями власти. Те сообщают им о предполагаемых проявлениях мета-способностей и помогают разыскивать мета-людей. Во многом благодаря этим связям к марту 2019 года в частном комплексе в Граце удерживают около сотни человек.",
    "place": "Грац, Австрия",
    "secondary": "meta",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0041",
    "date": "2015-09-22",
    "f": "rakshasy",
    "cat": "meta",
    "rank": 3,
    "title": "Задержание Валентины Блажек",
    "desc": "После разрушения родительского дома Валентину задерживают с применением прототипа нейронного блокиратора. Она становится первой принудительно удерживаемой пациенткой комплекса Вистнера. На момент задержания её нестабильные способности представляют реальную опасность для окружающих.",
    "place": "Прага, Чехия",
    "participants": [
      {
        "name": "Валентина Блажек",
        "href": "../characters/#%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%B8%D0%BD%D0%B0-%D0%B1%D0%BB%D0%B0%D0%B6%D0%B5%D0%BA",
        "img": "../data/images/characters/valentina-blazhek-portrait-web.webp"
      },
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ]
  },
  {
    "id": "maro-accident",
    "date": "2015-10-24",
    "f": "whitezone",
    "cat": "bio",
    "rank": 3,
    "title": "Автомобильная авария Златана Стефанова",
    "desc": "Двадцатилетний Златан получает тяжёлую черепно-мозговую травму в автомобильной аварии и впадает в кому. После возвращения к сознанию он испытывает дереализацию. Его мета-способности существовали ещё до происшествия.",
    "place": "США",
    "participants": [
      {
        "name": "Маро",
        "href": "../characters/#%D0%BC%D0%B0%D1%80%D0%BE",
        "img": "../data/images/characters/maro-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0050",
    "date": "2017-04-07",
    "f": "rakshasy",
    "cat": "bio",
    "rank": 3,
    "title": "Принудительная госпитализация Амели Бертран",
    "desc": "После семейного конфликта Амели применяет мета-способности против родственников. Её признают психически больной и направляют на принудительное лечение в психиатрическую больницу. Для подавления опасного поведения персонал использует сильнодействующие седативные препараты.",
    "place": "Окрестности Ясс, Румыния",
    "secondary": "meta",
    "participants": [
      {
        "name": "Амели Бертран",
        "href": "../characters/#%D0%B0%D0%BC%D0%B5%D0%BB%D0%B8-%D0%B1%D0%B5%D1%80%D1%82%D1%80%D0%B0%D0%BD",
        "img": "../data/images/characters/amelie-bertrand-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0018",
    "date": "2017-11-17",
    "f": "america",
    "cat": "disaster",
    "rank": 4,
    "title": "Массовое отравление воспитанников «Крыла нового дня»",
    "desc": "Из двадцати одного воспитанника организации пятнадцать погибают. Выживают лишь Эва Найт, Нимфея Эленис, Айла Аббас, Росс Пирсон, Вероника Рин и Александра Вегас. Деймон Мур объявляет произошедшее несчастным случаем, однако возникают слухи о преднамеренном отравлении.",
    "place": "Ленокс, штат Массачусетс, США",
    "participants": [
      {
        "name": "Эва Найт",
        "href": "../characters/#%D1%8D%D0%B2%D0%B0-%D0%BD%D0%B0%D0%B9%D1%82",
        "img": "../data/images/characters/eva-knight-portrait-web.webp"
      },
      {
        "name": "Нимфея Эленис",
        "href": "../characters/#%D0%BD%D0%B8%D0%BC%D1%84%D0%B5%D1%8F-%D1%8D%D0%BB%D0%B5%D0%BD%D0%B8%D1%81",
        "img": "../data/images/characters/nymphea-elenis-portrait-web.jpg"
      },
      {
        "name": "Айла Аббас",
        "href": "../characters/#%D0%B0%D0%B9%D0%BB%D0%B0-%D0%B0%D0%B1%D0%B1%D0%B0%D1%81",
        "img": "../data/images/characters/ayla-abbas-portrait-web.webp"
      },
      {
        "name": "Росс Пирсон",
        "href": "../characters/#%D1%80%D0%BE%D1%81%D1%81-%D0%BF%D0%B8%D1%80%D1%81%D0%BE%D0%BD",
        "img": "../data/images/characters/ross-pearson-portrait-web.webp"
      },
      {
        "name": "Вероника Рин",
        "href": "../characters/#%D0%B2%D0%B5%D1%80%D0%BE%D0%BD%D0%B8%D0%BA%D0%B0-%D1%80%D0%B8%D0%BD",
        "img": "../data/images/characters/veronika-rin-portrait-web.webp"
      },
      {
        "name": "Александра Вегас",
        "href": "../characters/#%D0%B0%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%B0-%D0%B2%D0%B5%D0%B3%D0%B0%D1%81",
        "img": "../data/images/characters/alexandra-vegas-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0019",
    "date": "2018-01-12",
    "f": "america",
    "cat": "bio",
    "rank": 3,
    "title": "Вступление Натали в «Крыло нового дня»",
    "desc": "Деймон Мур обещает восемнадцатилетней Натали новую семью — людей, способных понять и принять её. Натали становится седьмой и последней воспитанницей организации. В силу исключительного масштаба её мета-способностей она остаётся вне общей рейтинговой системы.",
    "place": "Ленокс, штат Массачусетс, США",
    "secondary": "meta",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      }
    ]
  },
  {
    "id": "united-america",
    "date": "2018-07-04",
    "f": "america",
    "cat": "politics",
    "rank": 5,
    "title": "Провозглашение Единой Америки",
    "desc": "В Вашингтоне Деймон Мур провозглашает создание Единой Америки, объединившей подавляющую часть Северной и Южной Америки. Образованию государства предшествуют многолетние дипломатические переговоры, межгосударственные соглашения, выборы и референдумы, сопровождающиеся политическим давлением и тайными операциями «Крыла нового дня». Основополагающими принципами новой державы объявляются континентальное единство и экономическое процветание. Интеграция оставшихся независимых территорий продолжается.",
    "place": "Вашингтон, Единая Америка",
    "participants": [
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0054",
    "date": "2019-01-22",
    "f": "rakshasy",
    "cat": "bio",
    "rank": 3,
    "title": "Знакомство будущих Ракшасов",
    "desc": "В исследовательском комплексе Курта Вистнера знакомятся Дариан Сорель, Валентина Блажек и недавно доставленный туда четырёхлетний Эмиль Грант. Несмотря на принудительный характер содержания, испытуемые имеют возможность общаться между собой.\n\nПосле освобождения 1 марта 2019 года их пути временно расходятся. Позднее они вновь встречаются, а присоединение Амели Бертран становится предпосылкой формирования будущего Квартета Ракшасов.",
    "place": "Грац, Австрия",
    "participants": [
      {
        "name": "Дариан Сорель",
        "href": "../characters/#%D0%B4%D0%B0%D1%80%D0%B8%D0%B0%D0%BD-%D1%81%D0%BE%D1%80%D0%B5%D0%BB%D1%8C",
        "img": "../data/images/characters/darian-sorel-portrait-web.webp"
      },
      {
        "name": "Валентина Блажек",
        "href": "../characters/#%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%B8%D0%BD%D0%B0-%D0%B1%D0%BB%D0%B0%D0%B6%D0%B5%D0%BA",
        "img": "../data/images/characters/valentina-blazhek-portrait-web.webp"
      },
      {
        "name": "Эмиль Грант",
        "href": "../characters/#%D1%8D%D0%BC%D0%B8%D0%BB%D1%8C-%D0%B3%D1%80%D0%B0%D0%BD%D1%82",
        "img": "../data/images/characters/emil-grant-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0002",
    "date": "2019-03-01",
    "f": "rakshasy",
    "cat": "meta",
    "rank": 5,
    "title": "День Стеклянных Стен",
    "desc": "Журналист Вильгельм Риверс освобождает около сотни мета-людей, принудительно удерживаемых в исследовательском комплексе Курта Вистнера. Часть освобождённых расправляется с сотрудниками, а сам комплекс подвергается разрушению.",
    "place": "Грац, Австрия",
    "secondary": "disaster",
    "participants": [
      {
        "name": "Вильгельм Риверс",
        "href": "../characters/#%D0%B2%D0%B8%D0%BB%D1%8C%D0%B3%D0%B5%D0%BB%D1%8C%D0%BC-%D1%80%D0%B8%D0%B2%D0%B5%D1%80%D1%81",
        "img": "../data/images/characters/vilgelm-rivers-portrait-web.webp"
      },
      {
        "name": "Маркус Кросс",
        "href": "../characters/#%D0%BC%D0%B0%D1%80%D0%BA%D1%83%D1%81-%D0%BA%D1%80%D0%BE%D1%81%D1%81",
        "img": "../data/images/characters/marcus-cross-portrait-web.webp"
      },
      {
        "name": "Валентина Блажек",
        "href": "../characters/#%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%B8%D0%BD%D0%B0-%D0%B1%D0%BB%D0%B0%D0%B6%D0%B5%D0%BA",
        "img": "../data/images/characters/valentina-blazhek-portrait-web.webp"
      },
      {
        "name": "Лоренц Вейр"
      },
      {
        "name": "Дариан Сорель",
        "href": "../characters/#%D0%B4%D0%B0%D1%80%D0%B8%D0%B0%D0%BD-%D1%81%D0%BE%D1%80%D0%B5%D0%BB%D1%8C",
        "img": "../data/images/characters/darian-sorel-portrait-web.webp"
      },
      {
        "name": "Эмиль Грант",
        "href": "../characters/#%D1%8D%D0%BC%D0%B8%D0%BB%D1%8C-%D0%B3%D1%80%D0%B0%D0%BD%D1%82",
        "img": "../data/images/characters/emil-grant-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0028",
    "date": "2019-03-01",
    "f": "independent",
    "cat": "politics",
    "rank": 5,
    "title": "Начало европейского Коллапса",
    "desc": "Освобождение заключённых комплекса Вистнера становится отправной точкой масштабного кризиса европейской государственности. На территории континента распространяются мета-инциденты, происходят столкновения с регулярными вооружёнными силами. Отдельные мета-люди начинают подчинять себе населённые пункты и территории. Европейские государства постепенно утрачивают контроль над происходящим.",
    "place": "Континентальная Европа",
    "secondary": "war",
    "third": "meta",
    "participants": [
      {
        "name": "Валентина Блажек",
        "href": "../characters/#%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%B8%D0%BD%D0%B0-%D0%B1%D0%BB%D0%B0%D0%B6%D0%B5%D0%BA",
        "img": "../data/images/characters/valentina-blazhek-portrait-web.webp"
      },
      {
        "name": "Дариан Сорель",
        "href": "../characters/#%D0%B4%D0%B0%D1%80%D0%B8%D0%B0%D0%BD-%D1%81%D0%BE%D1%80%D0%B5%D0%BB%D1%8C",
        "img": "../data/images/characters/darian-sorel-portrait-web.webp"
      },
      {
        "name": "Эмиль Грант",
        "href": "../characters/#%D1%8D%D0%BC%D0%B8%D0%BB%D1%8C-%D0%B3%D1%80%D0%B0%D0%BD%D1%82",
        "img": "../data/images/characters/emil-grant-portrait-web.webp"
      },
      {
        "name": "Амели Бертран",
        "href": "../characters/#%D0%B0%D0%BC%D0%B5%D0%BB%D0%B8-%D0%B1%D0%B5%D1%80%D1%82%D1%80%D0%B0%D0%BD",
        "img": "../data/images/characters/amelie-bertrand-portrait-web.webp"
      }
    ],
    "pair": "DW-0070"
  },
  {
    "id": "DW-0055",
    "date": "2019-04-07",
    "f": "arcadia",
    "cat": "bio",
    "secondary": "meta",
    "rank": 4,
    "title": "Переезд Вистнера и Дорна на Британские острова",
    "desc": "После уничтожения исследовательского комплекса Курт Вистнер и Элиас Дорн предпринимают попытки сдержать последствия массового освобождения мета-людей, задействуя сохранившиеся ресурсы и связи с государственными структурами.\n\nНа фоне стремительно ухудшающейся обстановки Дорн становится жертвой нападения мета-человека и получает тяжёлую травму ноги, последствия которой сохраняются на всю жизнь. Осознав невозможность восстановления контроля над ситуацией, Вистнер и Дорн покидают континентальную Европу и перебираются на Британские острова, где впоследствии станут одними из создателей Аркадии.",
    "place": "Европа → Великобритания",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      },
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0068",
    "date": "2019-04-23",
    "f": "america",
    "cat": "bio",
    "secondary": "meta",
    "rank": 3,
    "title": "Гибель Айлы Аббас",
    "desc": "После неудачных попыток устранения бывшего флотского офицера Арнольда Хольцера руководство «Крыла нового дня» поручает эту задачу Айле Аббас — своей наиболее эффективной специалистке по ликвидации.\n\nПротивостояние продолжается около двух месяцев, сопровождаясь гибелью жены, родственников и сослуживцев Хольцера. В конечном итоге Арнольду удаётся убить преследовательницу на верфи в Хэмптон-Роудс.\n\nДеймон Мур лишается одного из наиболее опасных оперативников ещё до ухода Натали из «Крыла».",
    "place": "Хэмптон-Роудс, Виргиния, Единая Америка",
    "participants": [
      {
        "name": "Айла Аббас",
        "href": "../characters/#%D0%B0%D0%B9%D0%BB%D0%B0-%D0%B0%D0%B1%D0%B1%D0%B0%D1%81",
        "img": "../data/images/characters/ayla-abbas-portrait-web.webp"
      },
      {
        "name": "Арнольд Хольцер",
        "href": "../characters/#%D0%B0%D1%80%D0%BD%D0%BE%D0%BB%D1%8C%D0%B4-%D1%85%D0%BE%D0%BB%D1%8C%D1%86%D0%B5%D1%80",
        "img": "../data/images/characters/arnold-holzer-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0072",
    "date": "2019-05-06",
    "f": "arcadia",
    "cat": "politics",
    "secondary": "meta",
    "rank": 4,
    "title": "Изоляция Британских островов",
    "desc": "После переезда в Великобританию Элиас Дорн и Курт Вистнер используют свои связи и результаты исследований мета-феномена, чтобы предупредить британское руководство о масштабах надвигающейся катастрофы.\n\nДорн получает должность советника правительства по национальной безопасности. По его рекомендации власти вводят строгий режим пограничного контроля и ограничивают сообщение с континентальной Европой.\n\nСвоевременно принятые меры позволяют Великобритании избежать разрушений, сопровождающих первую волну европейского Коллапса, и сохранить государственные институты.",
    "place": "Британские острова",
    "participants": [
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      },
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ],
    "pair": "DW-0073"
  },
  {
    "id": "DW-0071",
    "date": "2019-05-18",
    "f": "rakshasy",
    "cat": "bio",
    "secondary": "meta",
    "rank": 3,
    "title": "Освобождение Амели Бертран",
    "desc": "В условиях нарастающего европейского Коллапса психиатрическая лечебница, в которой принудительно содержится Амели Бертран, частично утрачивает работоспособность, хотя в ней ещё остаётся медицинский персонал.\n\nДариан Сорель, Валентина Блажек и Эмиль Грант случайно обнаруживают лечебницу и освобождают Амели. Знакомство с ещё одним обладателем разрушительных мета-способностей приводит к её присоединению к компании. Так складывается состав будущего Квартета Ракшасов, хотя сам союз окончательно оформится значительно позднее.",
    "place": "Окрестности Ясс, Румыния",
    "participants": [
      {
        "name": "Амели Бертран",
        "href": "../characters/#%D0%B0%D0%BC%D0%B5%D0%BB%D0%B8-%D0%B1%D0%B5%D1%80%D1%82%D1%80%D0%B0%D0%BD",
        "img": "../data/images/characters/amelie-bertrand-portrait-web.webp"
      },
      {
        "name": "Дариан Сорель",
        "href": "../characters/#%D0%B4%D0%B0%D1%80%D0%B8%D0%B0%D0%BD-%D1%81%D0%BE%D1%80%D0%B5%D0%BB%D1%8C",
        "img": "../data/images/characters/darian-sorel-portrait-web.webp"
      },
      {
        "name": "Валентина Блажек",
        "href": "../characters/#%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%B8%D0%BD%D0%B0-%D0%B1%D0%BB%D0%B0%D0%B6%D0%B5%D0%BA",
        "img": "../data/images/characters/valentina-blazhek-portrait-web.webp"
      },
      {
        "name": "Эмиль Грант",
        "href": "../characters/#%D1%8D%D0%BC%D0%B8%D0%BB%D1%8C-%D0%B3%D1%80%D0%B0%D0%BD%D1%82",
        "img": "../data/images/characters/emil-grant-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0003",
    "date": "2019-06-15",
    "f": "america",
    "cat": "politics",
    "rank": 3,
    "title": "Уход Натали из «Крыла нового дня»",
    "desc": "Разочаровавшись в «Крыле нового дня» и осознав истинный характер намерений Деймона Мура, Натали Рут отказывается от дальнейшего участия в его политической деятельности. Она открыто объявляет о своём уходе из организации. Мур лишается контроля над наиболее могущественной из своих воспитанниц.",
    "place": "Ленокс, штат Массачусетс, Единая Америка",
    "secondary": "meta",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0056",
    "date": "2019-06-22",
    "f": "tenebrion",
    "cat": "bio",
    "secondary": "relations",
    "rank": 4,
    "title": "Знакомство Натали с Эриком и Джоном",
    "desc": "Вскоре после ухода из «Крыла нового дня» Натали Рут случайно знакомится с уличным преступником Эриком Сэндом и бывшим полицейским Джоном Гарстоном.\n\nМежду Натали и Эриком возникает взаимная симпатия, способствующая их дальнейшему сближению. Оба мужчины впоследствии становятся соратниками Натали в Американском кризисе и сыграют ключевую роль в её спасении после поражения в 2023 году.",
    "place": "Единая Америка",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Эрик Сэнд",
        "href": "../characters/#%D1%8D%D1%80%D0%B8%D0%BA-%D1%81%D1%8D%D0%BD%D0%B4",
        "img": "../data/images/characters/eric-sand-portrait-web.webp"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0075",
    "date": "2019-07-01",
    "dateLabel": "2019",
    "f": "arcadia",
    "cat": "science",
    "secondary": "economy",
    "rank": 3,
    "title": "Разработка «Изумруда» и замысел Купола",
    "desc": "Вскоре после переезда в Великобританию Курт Вистнер начинает работать над энергетической независимостью островов. Он берётся за усовершенствование технологии управляемого термоядерного синтеза. Из этой работы впоследствии вырастет энергетическая система «Изумруд».\n\nВистнер опасается, что мета-люди с континента сумеют добраться до островов даже при закрытых границах. Он приступает к разработке концепции силового Купола.",
    "place": "Великобритания",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ]
  },
  {
    "id": "reunion-ruth",
    "date": "2019-07-21",
    "f": "tenebrion",
    "cat": "bio",
    "rank": 2,
    "title": "Воссоединение сестёр Рут",
    "desc": "После ухода Натали из «Крыла нового дня» Эмили Рут разыскивает младшую сестру, к тому времени уже познакомившуюся с Эриком Сэндом и Джоном Гарстоном. Эмили предлагает Натали пожить у неё, стремясь восстановить отношения с сестрой и помочь ей обустроить самостоятельную жизнь.",
    "place": "Бостон, штат Массачусетс, Единая Америка",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Эмили Рут"
      }
    ]
  },
  {
    "id": "DW-0022",
    "date": "2019-09-14",
    "f": "tenebrion",
    "cat": "bio",
    "rank": 2,
    "title": "Конфликт сестёр Рут",
    "desc": "В ходе конфликта с Эмили Натали Рут уменьшает старшую сестру и заключает её в хрустальную сферу собственного пирсинга, лишая возможности самостоятельно освободиться. Эмили проводит в заточении не менее суток. Вмешательство Джона Гарстона позволяет убедить Натали освободить сестру и вернуть ей прежний облик.",
    "place": "Бостон, штат Массачусетс, Единая Америка",
    "secondary": "meta",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Эмили Рут"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0023",
    "date": "2019-09-21",
    "f": "tenebrion",
    "cat": "bio",
    "rank": 2,
    "title": "Бегство Эмили Рут на Британские острова",
    "desc": "Опасаясь за безопасность Эмили, Джон Гарстон тайно организует её отъезд на Британские острова, намереваясь впоследствии присоединиться к ней. Узнав о случившемся, Натали Рут необратимо подчиняет сознание Джона, лишая его возможности ослушаться её распоряжений. Эмили остаётся в Великобритании, а Гарстон вынужден остаться рядом с Натали.",
    "place": "Бостон, штат Массачусетс, Единая Америка",
    "secondary": "meta",
    "participants": [
      {
        "name": "Эмили Рут"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      },
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0024",
    "date": "2020-06-12",
    "f": "whitezone",
    "cat": "bio",
    "rank": 4,
    "title": "Московская катастрофа",
    "desc": "В день шестнадцатилетия сестёр Спасских российские власти предпринимают попытку принудительной изоляции Лилии, способности которой были выявлены по записям камер наблюдения. Родители девушки оказывают сопротивление задержанию. Противостояние перерастает в открытый конфликт с привлечением вооружённых сил. Лилия впервые раскрывает значительную часть своего мета-потенциала, обрушивая на Москву разрушительный торнадо. Увлечённая ощущением собственного могущества, она продолжает разрушения даже после устранения непосредственной угрозы. Ульяна убеждает сестру остановиться.",
    "place": "Москва, Россия",
    "secondary": "meta",
    "participants": [
      {
        "name": "Лилия Спасская",
        "href": "../characters/#%D0%BB%D0%B8%D0%BB%D0%B8%D1%8F-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/liliya-spasskaya-portrait-web.webp"
      },
      {
        "name": "Ульяна Спасская",
        "href": "../characters/#%D1%83%D0%BB%D1%8C%D1%8F%D0%BD%D0%B0-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/ulyana-spasskaya-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0029",
    "date": "2020-06-12",
    "f": "whitezone",
    "cat": "politics",
    "rank": 5,
    "title": "Начало российского Коллапса",
    "desc": "Московская катастрофа становится началом продолжительного противостояния российских властей с мета-людьми, главными участницами которого становятся Лилия и Ульяна Спасские. В течение последующих трёх лет масштабные разрушения, экономический кризис и массовое перемещение населения приводят к постепенной утрате централизованного управления и распаду российской государственности. На территории страны сохраняются отдельные автономные поселения, региональные администрации и остатки вооружённых сил.",
    "place": "Россия",
    "secondary": "war",
    "third": "meta",
    "participants": [
      {
        "name": "Лилия Спасская",
        "href": "../characters/#%D0%BB%D0%B8%D0%BB%D0%B8%D1%8F-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/liliya-spasskaya-portrait-web.webp"
      },
      {
        "name": "Ульяна Спасская",
        "href": "../characters/#%D1%83%D0%BB%D1%8C%D1%8F%D0%BD%D0%B0-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/ulyana-spasskaya-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0025",
    "date": "2020-07-04",
    "f": "america",
    "cat": "politics",
    "rank": 5,
    "title": "Начало Американского кризиса",
    "desc": "После продолжительных и безуспешных попыток Деймона Мура восстановить контроль над Натали Рут их противостояние перерастает в открытый конфликт. При поддержке Эрика Сэнда и Джона Гарстона Натали выступает против существующего режима. Начинается Американский кризис, охвативший оба континента и продолжавшийся более трёх лет.",
    "place": "Единая Америка",
    "secondary": "war",
    "third": "meta",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      },
      {
        "name": "Эрик Сэнд",
        "href": "../characters/#%D1%8D%D1%80%D0%B8%D0%BA-%D1%81%D1%8D%D0%BD%D0%B4",
        "img": "../data/images/characters/eric-sand-portrait-web.webp"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0069",
    "date": "2020-10-13",
    "f": "america",
    "cat": "politics",
    "secondary": "bio",
    "rank": 4,
    "title": "Разрыв Нимфеи Эленис с Муром",
    "desc": "В первые месяцы Американского кризиса Нимфея Эленис покидает окружение Деймона Мура. Осознавая постепенно ослабевающее положение президента, она связывает своё будущее с Адрианом Гилбертом, в котором видит перспективного государственного руководителя.\n\nЕё образование в области политологии, экономики и права дополняет военный и управленческий опыт Гилберта. Начинается многолетнее сотрудничество, оказавшее значительное влияние на политическое устройство послекризисной Единой Америки.",
    "place": "Единая Америка",
    "participants": [
      {
        "name": "Нимфея Эленис",
        "href": "../characters/#%D0%BD%D0%B8%D0%BC%D1%84%D0%B5%D1%8F-%D1%8D%D0%BB%D0%B5%D0%BD%D0%B8%D1%81",
        "img": "../data/images/characters/nymphea-elenis-portrait-web.jpg"
      },
      {
        "name": "Адриан Гилберт",
        "href": "../characters/#%D0%B0%D0%B4%D1%80%D0%B8%D0%B0%D0%BD-%D0%B3%D0%B8%D0%BB%D0%B1%D0%B5%D1%80%D1%82",
        "img": "../data/images/characters/adrian-gilbert-portrait-web.webp"
      },
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0058",
    "date": "2021-04-12",
    "f": "whitezone",
    "cat": "bio",
    "secondary": "war",
    "rank": 4,
    "title": "Встреча Маро с Натали Рут",
    "desc": "В ходе Американского кризиса Златан Стефанов (Маро) действует совместно с группой наёмников и мародёров, среди которых находятся Сергей Курчатов и Андрей Журавлёв. Не являясь формальным командиром группы, Маро пользуется авторитетом благодаря своим мета-способностям и внушаемому им страху.\n\nЛичная встреча с Натали Рут и осознание масштаба её могущества оказывают глубокое влияние на мировосприятие Маро. Он становится одним из наиболее опасных участников Американского кризиса, не преследуя при этом каких-либо политических целей.",
    "place": "Единая Америка",
    "participants": [
      {
        "name": "Маро",
        "href": "../characters/#%D0%BC%D0%B0%D1%80%D0%BE",
        "img": "../data/images/characters/maro-portrait-web.webp"
      },
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Сергей Курчатов",
        "href": "../characters/#%D1%81%D0%B5%D1%80%D0%B3%D0%B5%D0%B9-%D0%BA%D1%83%D1%80%D1%87%D0%B0%D1%82%D0%BE%D0%B2",
        "img": "../data/images/characters/sergey-kurchatov-portrait-web.webp"
      },
      {
        "name": "Андрей Журавлёв",
        "href": "../characters/#%D0%B0%D0%BD%D0%B4%D1%80%D0%B5%D0%B9-%D0%B6%D1%83%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%B2",
        "img": "../data/images/characters/andrey-zhuravlev-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0030",
    "date": "2021-07-01",
    "f": "jamahiriya",
    "cat": "economy",
    "rank": 3,
    "title": "Начало водного кризиса на Аравийском полуострове",
    "desc": "Вследствие глобального экономического кризиса нарушаются поставки комплектующих и расходных материалов для опреснительных станций Аравийского полуострова. Постепенный выход оборудования из строя приводит к острому дефициту пресной воды, массовому перемещению населения и дестабилизации государственных институтов. Сохранение работоспособных систем водоснабжения становится одним из важнейших условий выживания населения региона.",
    "place": "Аравийский полуостров",
    "secondary": "disaster",
    "participants": [
      {
        "name": "Захир Аль-Нар",
        "href": "../characters/#%D0%B7%D0%B0%D1%85%D0%B8%D1%80-%D0%B0%D0%BB%D1%8C-%D0%BD%D0%B0%D1%80",
        "img": "../data/images/characters/zahir-al-nar-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0053",
    "date": "2021-07-19",
    "f": "whitezone",
    "cat": "bio",
    "rank": 3,
    "title": "Захват Сочи",
    "desc": "Сёстры Спасские прибывают на черноморское побережье. Ульяна демонстрирует разрушительный потенциал своих мета-способностей и подчиняет себе курортный город, организуя роскошную жизнь за счёт местного населения. Вскоре Лилия, утратив интерес к оседлой жизни, покидает Сочи и продолжает самостоятельные странствия. Сёстры сохраняют исключительно близкие отношения.",
    "place": "Сочи, Россия",
    "secondary": "meta",
    "participants": [
      {
        "name": "Ульяна Спасская",
        "href": "../characters/#%D1%83%D0%BB%D1%8C%D1%8F%D0%BD%D0%B0-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/ulyana-spasskaya-portrait-web.webp"
      },
      {
        "name": "Лилия Спасская",
        "href": "../characters/#%D0%BB%D0%B8%D0%BB%D0%B8%D1%8F-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/liliya-spasskaya-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0027",
    "date": "2021-10-18",
    "f": "whitezone",
    "cat": "bio",
    "rank": 4,
    "title": "Гибель Сочи",
    "desc": "Попытка российских вооружённых сил восстановить контроль над Сочи приводит к масштабному противостоянию с Ульяной Спасской. Действия мета-человека выходят далеко за пределы самообороны, оборачиваясь разрушением значительной части города и массовой гибелью населения. Лишившись привычного комфорта, Ульяна покидает своё первое владение. Отныне она рассматривает окончательное уничтожение государственной власти как необходимое условие собственной независимости.",
    "place": "Сочи, Россия",
    "secondary": "war",
    "third": "meta",
    "participants": [
      {
        "name": "Ульяна Спасская",
        "href": "../characters/#%D1%83%D0%BB%D1%8C%D1%8F%D0%BD%D0%B0-%D1%81%D0%BF%D0%B0%D1%81%D1%81%D0%BA%D0%B0%D1%8F",
        "img": "../data/images/characters/ulyana-spasskaya-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0057",
    "date": "2023-06-15",
    "f": "tenebrion",
    "cat": "bio",
    "rank": 3,
    "title": "Остерман и Гончарова укрываются в бункере Янсенса",
    "desc": "В течение европейского Коллапса Артур Остерман и Ольга Гончарова пытаются сохранить остатки порядка, несмотря на постепенную утрату государственными структурами контроля над ситуацией.\n\nВ середине 2023 года, скрываясь от преследования, они просят убежища у Райана Янсенса. Одиннадцатилетний Райан, проживший в бункере один более четырёх лет, впускает их. Здесь Остерман и Гончарова переживают заключительный этап распада прежнего порядка.",
    "place": "Окрестности Винтерсвейка, Гелдерланд, Нидерланды",
    "participants": [
      {
        "name": "Артур Остерман",
        "href": "../characters/#%D0%B0%D1%80%D1%82%D1%83%D1%80-%D0%BE%D1%81%D1%82%D0%B5%D1%80%D0%BC%D0%B0%D0%BD",
        "img": "../data/images/characters/arthur-osterman-portrait-web.webp"
      },
      {
        "name": "Ольга Гончарова",
        "href": "../characters/#%D0%BE%D0%BB%D1%8C%D0%B3%D0%B0-%D0%B3%D0%BE%D0%BD%D1%87%D0%B0%D1%80%D0%BE%D0%B2%D0%B0",
        "img": "../data/images/characters/olga-goncharova-portrait-web.webp"
      },
      {
        "name": "Райан Янсенс",
        "href": "../characters/#%D1%80%D0%B0%D0%B9%D0%B0%D0%BD-%D1%8F%D0%BD%D1%81%D0%B5%D0%BD%D1%81",
        "img": "../data/images/characters/ryan-jansens-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0059",
    "date": "2023-08-22",
    "f": "america",
    "cat": "politics",
    "secondary": "war",
    "rank": 5,
    "title": "Гибель Деймона Мура",
    "desc": "На заключительном этапе Американского кризиса группа наёмников, среди которых находятся Маро, Сергей Курчатов и Андрей Журавлёв, захватывает Белый дом. В результате нападения и сопровождающих его мета-аномалий Деймон Мур и его администрация погибают.\n\nГибель президента обезглавливает центральную власть Единой Америки. В условиях государственного кризиса ответственность за восстановление порядка принимает на себя командующий Национальной гвардией Адриан Гилберт.",
    "place": "Вашингтон, Единая Америка",
    "participants": [
      {
        "name": "Деймон Мур",
        "href": "../characters/#%D0%B4%D0%B5%D0%B9%D0%BC%D0%BE%D0%BD-%D0%BC%D1%83%D1%80",
        "img": "../data/images/characters/damon-moore-portrait-web.webp"
      },
      {
        "name": "Маро",
        "href": "../characters/#%D0%BC%D0%B0%D1%80%D0%BE",
        "img": "../data/images/characters/maro-portrait-web.webp"
      },
      {
        "name": "Сергей Курчатов",
        "href": "../characters/#%D1%81%D0%B5%D1%80%D0%B3%D0%B5%D0%B9-%D0%BA%D1%83%D1%80%D1%87%D0%B0%D1%82%D0%BE%D0%B2",
        "img": "../data/images/characters/sergey-kurchatov-portrait-web.webp"
      },
      {
        "name": "Андрей Журавлёв",
        "href": "../characters/#%D0%B0%D0%BD%D0%B4%D1%80%D0%B5%D0%B9-%D0%B6%D1%83%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%B2",
        "img": "../data/images/characters/andrey-zhuravlev-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0060",
    "date": "2023-08-22",
    "f": "america",
    "cat": "war",
    "secondary": "meta",
    "rank": 5,
    "title": "Поражение Натали Рут",
    "desc": "В ходе ожесточённого сражения в Вашингтоне подразделения Национальной гвардии под командованием Адриана Гилберта вступают в противостояние с Натали Рут и наёмниками.\n\nПри содействии Борича Диваца Александра Вегас применяет свою мета-способность против Натали, разрушая её воспоминания. Последующий выброс мета-энергии сопровождается исчезновением обеих девушек. Температурные и сейсмические аномалии начинают рассеиваться.\n\nПоражение Натали знаменует завершение активной фазы Американского кризиса.",
    "place": "Вашингтон, Единая Америка",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Александра Вегас",
        "href": "../characters/#%D0%B0%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%B0-%D0%B2%D0%B5%D0%B3%D0%B0%D1%81",
        "img": "../data/images/characters/alexandra-vegas-portrait-web.webp"
      },
      {
        "name": "Борич Дивац",
        "href": "../characters/#%D0%B1%D0%BE%D1%80%D0%B8%D1%87-%D0%B4%D0%B8%D0%B2%D0%B0%D1%86",
        "img": "../data/images/characters/boric-divac-portrait-web.webp"
      },
      {
        "name": "Адриан Гилберт",
        "href": "../characters/#%D0%B0%D0%B4%D1%80%D0%B8%D0%B0%D0%BD-%D0%B3%D0%B8%D0%BB%D0%B1%D0%B5%D1%80%D1%82",
        "img": "../data/images/characters/adrian-gilbert-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0061",
    "date": "2023-08-22",
    "f": "tenebrion",
    "cat": "bio",
    "secondary": "meta",
    "rank": 5,
    "title": "Спасение Натали Рут",
    "desc": "После поражения в Вашингтоне Эрик Сэнд и Джон Гарстон обнаруживают Натали среди развалин раньше подразделений Национальной гвардии.\n\nВ результате воздействия Александры Вегас Натали утрачивает знания и навыки, необходимые для сознательного управления своими мета-способностями, сохраняя большую часть остальных воспоминаний. Тяжёлое физическое и психологическое состояние делает её практически беспомощной.\n\nЭрик заботится о Натали из искренней привязанности, тогда как Джон вынужден защищать её вследствие ранее оказанного на него мета-воздействия. Вместе они скрывают Натали от американских властей.",
    "place": "Вашингтон, Единая Америка",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Эрик Сэнд",
        "href": "../characters/#%D1%8D%D1%80%D0%B8%D0%BA-%D1%81%D1%8D%D0%BD%D0%B4",
        "img": "../data/images/characters/eric-sand-portrait-web.webp"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0063",
    "date": "2023-08-22",
    "f": "america",
    "cat": "politics",
    "secondary": "war",
    "rank": 5,
    "title": "Переход власти к Адриану Гилберту",
    "desc": "После гибели Деймона Мура и его администрации Адриан Гилберт, являясь высшим по должности среди уцелевших представителей руководства Единой Америки, принимает на себя управление державой.\n\nКомандующий Национальной гвардией вводит военное положение на подконтрольных территориях. Начинается восстановление государственного управления, подавление оставшихся очагов вооружённого сопротивления и возвращение отколовшихся регионов. Существенную роль в этом процессе играет личный авторитет Гилберта, заслуженный им в годы Американского кризиса.",
    "place": "Единая Америка",
    "participants": [
      {
        "name": "Адриан Гилберт",
        "href": "../characters/#%D0%B0%D0%B4%D1%80%D0%B8%D0%B0%D0%BD-%D0%B3%D0%B8%D0%BB%D0%B1%D0%B5%D1%80%D1%82",
        "img": "../data/images/characters/adrian-gilbert-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0062",
    "date": "2023-08-29",
    "f": "whitezone",
    "cat": "bio",
    "secondary": "war",
    "rank": 3,
    "title": "Бегство наёмников из Америки",
    "desc": "После гибели Деймона Мура и поражения Натали Рут Маро, Сергей Курчатов, Андрей Журавлёв и несколько других наёмников покидают Единую Америку на захваченном самолёте.\n\nОпасаясь преследования со стороны властей Гилберта, они направляются в Восточную Европу, где к этому времени практически разрушены прежние государственные структуры.",
    "place": "Единая Америка — Восточная Европа",
    "participants": [
      {
        "name": "Маро",
        "href": "../characters/#%D0%BC%D0%B0%D1%80%D0%BE",
        "img": "../data/images/characters/maro-portrait-web.webp"
      },
      {
        "name": "Сергей Курчатов",
        "href": "../characters/#%D1%81%D0%B5%D1%80%D0%B3%D0%B5%D0%B9-%D0%BA%D1%83%D1%80%D1%87%D0%B0%D1%82%D0%BE%D0%B2",
        "img": "../data/images/characters/sergey-kurchatov-portrait-web.webp"
      },
      {
        "name": "Андрей Журавлёв",
        "href": "../characters/#%D0%B0%D0%BD%D0%B4%D1%80%D0%B5%D0%B9-%D0%B6%D1%83%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%B2",
        "img": "../data/images/characters/andrey-zhuravlev-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0065",
    "date": "2023-09-04",
    "f": "tenebrion",
    "cat": "bio",
    "secondary": "politics",
    "rank": 3,
    "title": "Бегство Натали Рут в Европу",
    "desc": "Вскоре после завершения активной фазы Американского кризиса Эрик Сэнд и Джон Гарстон покидают Единую Америку вместе с Натали Рут, опасаясь преследования со стороны новых властей. Они направляются в континентальную Европу.\n\nНатали по-прежнему находится в тяжёлом физическом и психологическом состоянии и практически неспособна пользоваться своими мета-способностями. Ответственность за её безопасность и дальнейшее восстановление ложится на Эрика и Джона.\n\nИх бегство завершает американский период жизни Натали.",
    "place": "Единая Америка — континентальная Европа",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Эрик Сэнд",
        "href": "../characters/#%D1%8D%D1%80%D0%B8%D0%BA-%D1%81%D1%8D%D0%BD%D0%B4",
        "img": "../data/images/characters/eric-sand-portrait-web.webp"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0066",
    "date": "2023-09-19",
    "f": "tenebrion",
    "cat": "bio",
    "rank": 3,
    "title": "Лечение Натали Рут в Роттердаме",
    "desc": "После прибытия в Роттердам Эрик Сэнд и Джон Гарстон обращаются за медицинской помощью в сохранившее работоспособность отделение университетского медицинского центра Erasmus MC.\n\nЛечением Натали занимается Кристина Новак, специализирующаяся на неврологии. Узнав личность пациентки и обстоятельства утраты контроля над её мета-способностями, Кристина продолжает оказывать ей помощь.\n\nЭто знакомство становится началом многолетних близких отношений Натали и Кристины.",
    "place": "Роттердам, Нидерланды",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Кристина Новак",
        "href": "../characters/#%D0%BA%D1%80%D0%B8%D1%81%D1%82%D0%B8%D0%BD%D0%B0-%D0%BD%D0%BE%D0%B2%D0%B0%D0%BA",
        "img": "../data/images/characters/kristina-novak-square-20261209.webp"
      },
      {
        "name": "Эрик Сэнд",
        "href": "../characters/#%D1%8D%D1%80%D0%B8%D0%BA-%D1%81%D1%8D%D0%BD%D0%B4",
        "img": "../data/images/characters/eric-sand-portrait-web.webp"
      },
      {
        "name": "Джон Гарстон",
        "href": "../characters/#%D0%B4%D0%B6%D0%BE%D0%BD-%D0%B3%D0%B0%D1%80%D1%81%D1%82%D0%BE%D0%BD",
        "img": "../data/images/characters/john-garston-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0070",
    "date": "2023-12-31",
    "f": "independent",
    "cat": "politics",
    "secondary": "disaster",
    "rank": 5,
    "title": "Распад европейской государственности",
    "desc": "Почти пять лет разрушений, вызванных деятельностью мета-людей, приводят к окончательному распаду государственных структур континентальной Европы.\n\nОтдельные города и территории сохраняют местное самоуправление, медицинские учреждения и остатки инфраструктуры, однако единой системы управления и безопасности больше не существует. Значительная часть населения оказывается во власти вооружённых группировок и мета-людей.\n\nПопытки восстановить прежний государственный порядок не приносят результатов. Конец 2023 года обозначает условную границу длительного процесса, а не день падения последнего государства.",
    "place": "Континентальная Европа",
    "pair": "DW-0028",
    "participants": []
  },
  {
    "id": "DW-0067",
    "date": "2024-01-15",
    "f": "tenebrion",
    "cat": "bio",
    "secondary": "politics",
    "rank": 5,
    "title": "Знакомство Натали Рут с Артуром Остерманом",
    "desc": "Узнав от Кристины Новак о состоянии Натали Рут, Артур Остерман видит в её мета-способностях возможность остановить европейский Коллапс.\n\nПосле первоначального лечения Натали Остерман поручает Ольге Гончаровой доставить её вместе с Эриком Сэндом и Джоном Гарстоном в убежище Райана Янсенса. Кристина остаётся в больнице Роттердама, продолжая медицинскую деятельность.\n\nОстерман знакомится с Натали, намереваясь помочь ей восстановить способности и заручиться её содействием в борьбе с разрушительными мета-людьми Европы.",
    "place": "Убежище Янсенса, окрестности Винтерсвейка, Нидерланды",
    "participants": [
      {
        "name": "Натали Рут",
        "href": "../characters/#%D1%82%D0%B5%D0%BD%D0%B5%D0%B1%D1%80%D0%B8%D0%B0",
        "img": "../data/images/characters/tenebria-portrait-web.webp"
      },
      {
        "name": "Артур Остерман",
        "href": "../characters/#%D0%B0%D1%80%D1%82%D1%83%D1%80-%D0%BE%D1%81%D1%82%D0%B5%D1%80%D0%BC%D0%B0%D0%BD",
        "img": "../data/images/characters/arthur-osterman-portrait-web.webp"
      },
      {
        "name": "Ольга Гончарова",
        "href": "../characters/#%D0%BE%D0%BB%D1%8C%D0%B3%D0%B0-%D0%B3%D0%BE%D0%BD%D1%87%D0%B0%D1%80%D0%BE%D0%B2%D0%B0",
        "img": "../data/images/characters/olga-goncharova-portrait-web.webp"
      },
      {
        "name": "Райан Янсенс",
        "href": "../characters/#%D1%80%D0%B0%D0%B9%D0%B0%D0%BD-%D1%8F%D0%BD%D1%81%D0%B5%D0%BD%D1%81",
        "img": "../data/images/characters/ryan-jansens-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0064",
    "date": "2024-11-17",
    "f": "america",
    "cat": "politics",
    "rank": 5,
    "title": "Избрание Адриана Гилберта Председателем",
    "desc": "Более чем через год после завершения Американского кризиса в Единой Америке проводятся выборы Председателя.\n\nАдриан Гилберт, фактически руководивший державой со дня гибели Деймона Мура, одерживает уверенную победу. Широкая общественная поддержка обусловлена его деятельностью в годы кризиса и успехами в восстановлении государственного управления.\n\nПолучив официальный мандат, Гилберт продолжает восстановление экономики и территориальной целостности Единой Америки.",
    "place": "Единая Америка",
    "participants": [
      {
        "name": "Адриан Гилберт",
        "href": "../characters/#%D0%B0%D0%B4%D1%80%D0%B8%D0%B0%D0%BD-%D0%B3%D0%B8%D0%BB%D0%B1%D0%B5%D1%80%D1%82",
        "img": "../data/images/characters/adrian-gilbert-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0076",
    "date": "2025-07-01",
    "dateLabel": "2025",
    "f": "arcadia",
    "cat": "science",
    "secondary": "economy",
    "rank": 4,
    "title": "Первый промышленный реактор «Изумруда»",
    "desc": "В Великобритании вводят в эксплуатацию первый промышленный термоядерный реактор, разработанный под руководством Курта Вистнера. При сравнительно небольших размерах установка выдаёт высокую мощность.\n\nС её запуска начинается создание «Изумруда» — сети реакторов, которая со временем обеспечит энергией и силовой Купол Аркадии.",
    "place": "Великобритания",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0073",
    "date": "2028-05-14",
    "f": "arcadia",
    "cat": "politics",
    "secondary": "economy",
    "rank": 4,
    "title": "Открытие британских границ",
    "desc": "После девяти лет строгой изоляции британское правительство принимает решение о постепенном возобновлении международного сообщения.\n\nСтабилизация Единой Америки и становление Тенебриона создают предпосылки для восстановления дипломатических и экономических отношений. Одновременно Великобритания начинает принимать беженцев из Белой зоны.\n\nЭлиас Дорн поддерживает открытие границ, выступая при этом за сохранение строгого контроля над въезжающими. Решение впоследствии приводит к серьёзному внутреннему кризису.",
    "place": "Британские острова",
    "participants": [
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      }
    ],
    "pair": "DW-0072"
  },
  {
    "id": "DW-0074",
    "date": "2029-10-01",
    "dateLabel": "Осень 2029",
    "f": "arcadia",
    "cat": "politics",
    "secondary": "society",
    "rank": 5,
    "title": "Британский кризис и основание Аркадии",
    "desc": "Осенью 2029 года противоречия между сторонниками Тенебриона и Единой Америки, накопившиеся после открытия британских границ, перерастают в масштабные беспорядки. Напряжённость усугубляется притоком беженцев из Белой зоны. Кризис ставит под угрозу стабильность Британских островов, несмотря на отсутствие мета-людей среди участников противостояния.\n\nСовместными усилиями Курт Вистнер, Элиас Дорн и Юлиан Грей восстанавливают порядок. Британское руководство добровольно передаёт им властные полномочия при широкой поддержке населения. Их роль в спасении островов приносит им титул Спасителей. Одновременно с передачей власти Великобритания официально преобразуется в Аркадию.\n\nПосле кризиса страна вновь закрывает границы. К этому времени проект силового Купола уже готов: в 2030 году разворачивается его строительство.",
    "place": "Британские острова",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      },
      {
        "name": "Элиас Дорн",
        "href": "../characters/#%D1%8D%D0%BB%D0%B8%D0%B0%D1%81-%D0%B4%D0%BE%D1%80%D0%BD",
        "img": "../data/images/characters/elias-dorn-portrait-web.webp"
      },
      {
        "name": "Юлиан Грей",
        "href": "../characters/#%D1%8E%D0%BB%D0%B8%D0%B0%D0%BD-%D0%B3%D1%80%D0%B5%D0%B9",
        "img": "../data/images/characters/julian-grey-portrait-web.webp"
      }
    ]
  },
  {
    "id": "DW-0077",
    "date": "2030-07-01",
    "dateLabel": "2030",
    "f": "arcadia",
    "cat": "science",
    "secondary": "infra",
    "rank": 4,
    "title": "Начало строительства Купола",
    "desc": "В Аркадии начинается строительство силового Купола по проекту Курта Вистнера. К моменту Британского кризиса проект уже был готов. После повторного закрытия границ Спасители ускоряют его реализацию.\n\nВ разных частях страны разворачивают оборудование, которое предстоит подключить к «Изумруду» и объединить в единую систему защиты островов.",
    "place": "Аркадия",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ],
    "pair": "DW-0078"
  },
  {
    "id": "DW-0078",
    "date": "2037-07-01",
    "dateLabel": "2037",
    "f": "arcadia",
    "cat": "science",
    "secondary": "infra",
    "rank": 5,
    "title": "Первое замыкание Купола над Аркадией",
    "desc": "Спустя семь лет после начала строительства силовое поле впервые полностью накрывает Аркадию. Энергию для поддержания Купола обеспечивает «Изумруд» — сеть компактных термоядерных реакторов большой мощности.\n\nЗамысел Курта Вистнера, возникший ещё в 2019 году, воплощается в жизнь. Теперь острова от внешнего мира отделяет силовой барьер.",
    "place": "Аркадия",
    "participants": [
      {
        "name": "Курт Вистнер",
        "href": "../characters/#%D0%BA%D1%83%D1%80%D1%82-%D0%B2%D0%B8%D1%81%D1%82%D0%BD%D0%B5%D1%80",
        "img": "../data/images/characters/kurt-wistner-portrait-web.webp"
      }
    ],
    "pair": "DW-0077"
  }
];
const keys=Object.keys(categories),demo=[];
for(let i=0;i<140;i++){let y=2019+(i*17+Math.floor(i/7))%43,cat=keys[(i*5+3)%keys.length];demo.push({id:'demo'+i,date:y+'-'+String(1+i%12).padStart(2,'0')+'-'+String(1+i%27).padStart(2,'0'),f:order[(i*7+1)%13],cat,rank:1+i%5,title:categories[cat][0]+' — тестовая запись',desc:'Условное событие для проверки навигации и плотности шкалы. Не является частью канона.',demo:true})}
demo.push({id:'period-a',date:'2024-01-01',f:'tenebrion',cat:'religion',rank:5,title:'Начало условного периода',desc:'Демонстрация связанного события.',pair:'period-b',demo:true},{id:'period-b',date:'2028-12-31',f:'tenebrion',cat:'religion',rank:5,title:'Завершение условного периода',desc:'Демонстрация связанного события.',pair:'period-a',demo:true});
const demoPeople=[
 {name:'Натали Рут',img:'../data/images/characters/tenebria-portrait-web.webp',href:'../characters/#'+encodeURIComponent('тенебриа')},
 {name:'Амели Бертран',img:'../data/images/characters/amelie-bertrand-portrait-web.webp',href:'../characters/#'+encodeURIComponent('амели-бертран')},
 {name:'Ульяна Спасская',img:'../data/images/characters/ulyana-spasskaya-portrait-web.webp',href:'../characters/#'+encodeURIComponent('ульяна-спасская')},
 {name:'Валентина Блажек',img:'../data/images/characters/valentina-blazhek-portrait-web.webp',href:'../characters/#'+encodeURIComponent('валентина-блажек')}
];
demo.push(
 {id:'portrait-two',date:'2001-06-03',f:'tenebrion',cat:'relations',rank:4,title:'Проверка двух участников',desc:'Условное событие для проверки смены двух портретов. Не является частью канона.',participants:demoPeople.slice(0,2),demo:true},
 {id:'portrait-four',date:'2003-04-04',f:'tenebrion',cat:'society',rank:3,title:'Проверка четырёх участников',desc:'Условное событие для проверки карусели четырёх участников и длинного исторического описания. '.repeat(14),participants:demoPeople,demo:true},
 {id:'portrait-zero',date:'2005-05-05',f:'tenebrion',cat:'other',rank:2,title:'Проверка без участников',desc:'Условная запись без портрета. Не является частью канона.',demo:true}
);
const yr=e=>+e.date.slice(0,4),frac=e=>{let a=Date.UTC(yr(e),0,1),b=Date.UTC(yr(e)+1,0,1);return yr(e)+(Date.parse(e.date+'T00:00:00Z')-a)/(b-a)};
let test=false,mode='near',center=frac(approved[0]),selected=approved[0],enabled=new Set(order),hits=[],drag=null,raf=0;const canvas=$('canvas'),ctx=canvas.getContext('2d'),paths=Object.fromEntries(keys.map(k=>[k,new Path2D(categories[k][1])]));
function records(){return [...approved,...(test?demo:[])].filter(e=>enabled.has(e.f)).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id))}
function color(e){return F.find(f=>f.key===e.f)?.c||'#91a4b8'}
function node(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function dateText(e){return e.dateLabel||e.date.split('-').reverse().join('.')}
let portraitIndex=0,portraitStart=null;
const pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.3" fill="#101b21"/></svg>';
function participants(e){return e.participants|| (e.person?[e.person]:[])}
function setDetail(){
  const e=selected,box=$('detail');box.replaceChildren();portraitIndex=0;
  $('stage').style.setProperty('--c',e?color(e):'#4fc3f7');
  const people=e?participants(e):[];box.classList.toggle('no-person',!people.length);
  const content=node('div','copy');box.append(content);
  if(!e){content.append(node('div','meta','ИСТОРИЧЕСКИЙ РЕЕСТР'),node('div','date',String(Math.floor(center))),node('h1','','Нет записей в выбранном периоде'),node('p','desc','Перейдите к соседнему событию или выберите другой год.'));return}
  const m=node('div','meta');m.innerHTML=svg(categories[e.cat][1]);m.setAttribute('role','img');m.setAttribute('aria-label',[categories[e.cat][0],e.secondary&&categories[e.secondary][0]].filter(Boolean).join(' · '));
  if(e.secondary){let s=node('span','secondary');s.innerHTML=svg(categories[e.secondary][1]);s.title=categories[e.secondary][0];m.append(s)}
  const year=node('div','year',String(yr(e)));
  content.append(m,...(e.dateLabel===String(yr(e))?[]:[node('div','date',e.dateLabel?e.dateLabel.replace(/\s+\d{4}$/,''):e.date.slice(8,10)+'.'+e.date.slice(5,7))]),year,node('h1','',e.title));
  if(e.place){let place=node('div','place');place.innerHTML=pin;place.append(node('span','',e.place));content.append(place)}
  const scroll=node('div','desc-wrap');scroll.append(node('p','desc',e.desc||''));content.append(scroll);
  if(e.pair){let p=records().find(x=>x.id===e.pair);if(p){let rel=node('div','related');for(let x of [e,p].sort((a,b)=>a.date.localeCompare(b.date))){let b=node('button','',dateText(x)+' · '+x.title);b.onclick=()=>choose(x);rel.append(b)}scroll.append(rel)}}
  if(e.demo)scroll.append(node('div','note','ДЕМОНСТРАЦИОННЫЕ ДАННЫЕ'));
  if(people.length){
    const portrait=node('div','portrait');portrait.setAttribute('aria-label','Участники события');
    const clip=document.createElementNS('http://www.w3.org/2000/svg','svg');clip.setAttribute('width','0');clip.setAttribute('height','0');clip.setAttribute('aria-hidden','true');clip.innerHTML='<defs><clipPath id="portraitClip" clipPathUnits="objectBoundingBox"><path d="M .49 .035 C .55 .025 .64 .022 .7 .017 L .94 .002 Q 1 0 1 .045 L .98 .86 Q .98 .94 .91 .955 L .12 1 Q .01 1 .02 .94 L .12 .39 Q .17 .15 .32 .075 Q .4 .04 .49 .035 Z"/></clipPath><filter id="portraitBlackKey" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  3 3 3 0 -0.1"/></filter></defs>';
    const frame=node('div','portrait-frame');const img=node('img','portrait-photo');img.alt='';img.draggable=false;frame.append(img);
    const shade=node('div','portrait-shade');
    const outline=document.createElementNS('http://www.w3.org/2000/svg','svg');outline.setAttribute('viewBox','0 0 300 400');outline.setAttribute('preserveAspectRatio','none');outline.setAttribute('class','portrait-outline');outline.setAttribute('aria-hidden','true');outline.innerHTML='<defs><linearGradient id="edge" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ffb447" stop-opacity=".86"/><stop offset=".45" stop-color="#ffdc89" stop-opacity=".2"/><stop offset=".85" stop-color="#ffb84f" stop-opacity=".7"/></linearGradient></defs><path d="M147 14 C165 10 192 9 210 7 L282 1 Q300 0 300 18 L294 344 Q294 376 273 382 L36 400 Q3 400 6 376 L36 156 Q51 60 96 30 Q120 16 147 14 Z" fill="none" stroke="url(#edge)" stroke-width="1.7" vector-effect="non-scaling-stroke"/>';
    const photoLink=node('a','portrait-hit');photoLink.setAttribute('aria-label','Открыть досье персонажа');photoLink.draggable=false;photoLink.addEventListener('dragstart',ev=>ev.preventDefault());photoLink.append(frame,shade,outline);
    portrait.append(clip,photoLink);
    let dots=null;if(people.length>1){dots=node('div','dots');for(let i=0;i<people.length;i++){let dot=node('button');dot.type='button';dot.setAttribute('aria-label','Участник '+(i+1));dot.onclick=()=>showPortrait(i);dots.append(dot)}portrait.append(dots)}
    box.append(portrait);
    function showPortrait(i){portraitIndex=(i+people.length)%people.length;const p=people[portraitIndex];img.classList.add('entering');const apply=()=>{if(p.img){img.src=p.img;img.hidden=false}else{img.removeAttribute('src');img.hidden=true}img.alt=p.name;if(p.href)photoLink.href=p.href;else photoLink.removeAttribute('href');photoLink.tabIndex=p.href?0:-1;photoLink.setAttribute('aria-label','Досье: '+p.name);dots?.querySelectorAll('button').forEach((d,j)=>d.classList.toggle('active',j===portraitIndex));requestAnimationFrame(()=>img.classList.remove('entering'))};if(img.getAttribute('src'))setTimeout(apply,110);else apply()}
    let swiped=false;photoLink.addEventListener('click',ev=>{if(swiped||!photoLink.hasAttribute('href'))ev.preventDefault();swiped=false});portrait.addEventListener('pointerdown',ev=>{portraitStart={x:ev.clientX,y:ev.clientY};swiped=false});portrait.addEventListener('pointermove',ev=>{if(!portraitStart)return;const dx=ev.clientX-portraitStart.x,dy=ev.clientY-portraitStart.y;if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)&&!portrait.hasPointerCapture(ev.pointerId))portrait.setPointerCapture(ev.pointerId)});
    portrait.addEventListener('pointerup',ev=>{if(!portraitStart)return;let dx=ev.clientX-portraitStart.x,dy=ev.clientY-portraitStart.y;portraitStart=null;if(people.length>1&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){swiped=true;showPortrait(portraitIndex+(dx<0?1:-1));setTimeout(()=>{swiped=false},120)}});
    showPortrait(0);
  }
  scroll.scrollTop=0;
}
function layout(){let labels=$('labels');labels.replaceChildren(node('div','labelhead','ГОД'));for(let f of F.filter(x=>enabled.has(x.key))){let l=node('div','label');l.style.setProperty('--fc',f.c);l.title=f.name;l.append(node('span','full',f.name),node('span','short',f.short));labels.append(l)}$('status').textContent=test?'ТЕСТОВЫЕ ДАННЫЕ':'УТВЕРЖДЁННЫЕ СОБЫТИЯ';$('near').classList.toggle('active',mode==='near');$('wide').classList.toggle('active',mode==='wide');draw()}
function span(){return Math.min(18,Math.max(4,canvas.clientWidth/70))}
function draw(){const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(!w||!h)return;let dpr=Math.min(devicePixelRatio||1,3);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);let fs=F.filter(f=>enabled.has(f.key)),top=32,rh=(h-top)/fs.length,s=mode==='wide'?88:span(),lo=mode==='wide'?1974.5:center-s/2,hi=lo+s;const px=y=>(y-lo)/(hi-lo)*w;let es=records();hits=[];ctx.font='10px monospace';ctx.textAlign='center';ctx.textBaseline='middle';let tick=mode==='wide'?(w<500?10:5):Math.max(1,Math.ceil(s/(w/75)));for(let y=Math.max(1975,Math.ceil(lo/tick)*tick);y<=Math.min(2061,hi);y+=tick){let x=px(y);ctx.strokeStyle='#7faac029';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.fillStyle='#8da6b9';if(x>22&&x<w-22)ctx.fillText(String(y),x,13)}
fs.forEach((f,i)=>{let y=top+i*rh;let gradient=ctx.createLinearGradient(0,0,w,0);gradient.addColorStop(0,f.c+'05');gradient.addColorStop(.5,f.c+'13');gradient.addColorStop(1,f.c+'02');ctx.fillStyle=gradient;ctx.fillRect(0,y,w,rh);ctx.strokeStyle=f.c+'35';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,y+rh);ctx.lineTo(w,y+rh);ctx.stroke();let lane=es.filter(e=>e.f===f.key);for(let e of lane){if(!e.pair)continue;let p=lane.find(x=>x.id===e.pair);if(!p||frac(p)<=frac(e))continue;let a=Math.max(0,px(frac(e))),b=Math.min(w,px(frac(p)));if(b<=a)continue;ctx.strokeStyle=f.c;ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(a,y+rh-2);ctx.lineTo(b,y+rh-2);ctx.stroke();ctx.globalAlpha=1}
let buckets=[];let minGap=Math.max(13,Math.min(25,rh*.92));for(let e of lane){let x=px(frac(e));if(x<0||x>w)continue;let last=buckets[buckets.length-1];if(last&&x-last.x<minGap){last.items.push(e)}else buckets.push({x,items:[e]})}
for(let b of buckets){let e=b.items.find(x=>x.id===selected?.id)||b.items.reduce((a,x)=>x.rank>a.rank?x:a),s=Math.max(9,Math.min(rh-3,13+e.rank*2)),x=Math.max(s/2,Math.min(w-s/2,b.x)),cy=y+rh/2,sel=b.items.some(x=>x.id===selected?.id);ctx.globalAlpha=sel?1:[.32,.52,.73,.92,1][e.rank-1];ctx.fillStyle=sel?f.c:f.c+'26';ctx.strokeStyle=f.c;ctx.lineWidth=e.rank===5?1.7:1;if(e.rank===5){ctx.shadowColor=f.c;ctx.shadowBlur=sel?9:4}ctx.beginPath();ctx.roundRect(x-s/2,cy-s/2,s,s,Math.min(4,s/4));ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.save();ctx.translate(x-s*.34,cy-s*.34);ctx.scale(s*.68/24,s*.68/24);ctx.strokeStyle=sel?'#071019':f.c;ctx.lineWidth=1.8;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(paths[e.cat]);ctx.restore();ctx.globalAlpha=1;if(b.items.length>1){ctx.fillStyle='#d5e6f4';ctx.font='8px monospace';ctx.fillText(String(b.items.length),x+s/2+3,cy-3)}hits.push({x,cy,r:Math.max(12,s/2+3),items:b.items})}
});ctx.strokeStyle='#b9e8ff';ctx.globalAlpha=.8;ctx.lineWidth=1;ctx.shadowColor='#69d6ff';ctx.shadowBlur=7;ctx.beginPath();ctx.moveTo(px(center),0);ctx.lineTo(px(center),h);ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1}
function sync(){let es=records();$('seek').value=Math.floor(center);$('current').value=String(Math.floor(center));$('seek').style.setProperty('--progress',((Math.floor(center)-1975)/86*100)+'%');$('prev').disabled=!es.some(e=>frac(e)<center-.00001);$('next').disabled=!es.some(e=>frac(e)>center+.00001);setDetail();draw()}
function choose(e){selected=e;center=frac(e);sync()}
function go(y){center=Math.max(1975,Math.min(2061.999,y));let es=records(),matches=es.filter(e=>yr(e)===Math.floor(center));selected=matches.length?matches.reduce((a,b)=>Math.abs(frac(a)-center)<=Math.abs(frac(b)-center)?a:b):null;if(selected)center=frac(selected);sync()}
function adjacent(dir){let es=records();let x=dir>0?es.find(e=>frac(e)>center+.00001):es.slice().reverse().find(e=>frac(e)<center-.00001);if(x)choose(x)}
function dialog(title){$('modalTitle').textContent=title;$('modalBody').replaceChildren();if(!$('modal').open)$('modal').showModal();return $('modalBody')}
function group(es){if(es.length===1){choose(es[0]);return}let b=dialog('События');for(let e of es){let a=node('button','choice',dateText(e)+' · '+e.title);a.style.setProperty('--fc',color(e));a.onclick=()=>{$('modal').close();choose(e)};b.append(a)}}
function filters(){let b=dialog('Фракции');for(let f of F){let l=node('label','filter');l.style.setProperty('--fc',f.c);let c=node('input');c.type='checkbox';c.checked=enabled.has(f.key);c.onchange=()=>{if(c.checked)enabled.add(f.key);else if(enabled.size>1)enabled.delete(f.key);else c.checked=true;if(selected&&!enabled.has(selected.f))selected=null;layout();sync()};l.append(c,node('i'),node('span','',f.name));b.append(l)}let all=node('button','choice','Показать все');all.onclick=()=>{enabled=new Set(order);layout();sync();filters()};b.append(all)}
$('filter').onclick=filters;$('close').onclick=()=>$('modal').close();
$('help').onclick=()=>{let b=dialog('Хронология');b.append(node('p','','Нажмите на пиктограмму, чтобы открыть событие. Перемещайте шкалу пальцем или мышью. Стрелки переключают соседние события, ползунок — год. Режим «Вся история» показывает весь диапазон.'));let l=node('label','filter'),c=node('input');c.type='checkbox';c.checked=test;c.onchange=()=>{test=c.checked;if(selected?.demo)choose(approved[0]);layout();sync()};l.append(c,node('span','','Показать условные тестовые записи'));b.append(l,node('p','','В реестре '+approved.length+' согласованных событий. Тестовые записи не входят в канон.'))};
$('near').onclick=()=>{mode='near';layout()};$('wide').onclick=()=>{mode='wide';layout()};$('prev').onclick=()=>adjacent(-1);$('next').onclick=()=>adjacent(1);$('seek').oninput=e=>go(+e.target.value+.5);
function fromX(x){let w=canvas.clientWidth;return mode==='wide'?1974.5+x/w*88:center+(x/w-.5)*span()}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,center,moved:false};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)<7)return;if(!drag.moved&&Math.abs(dy)>Math.abs(dx)){drag=null;return}drag.moved=true;{center=Math.max(1975,Math.min(2061.999,drag.center-dx/canvas.clientWidth*(mode==='wide'?88:span())));if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();$('current').value=String(Math.floor(center));$('seek').value=Math.floor(center);$('seek').style.setProperty('--progress',((Math.floor(center)-1975)/86*100)+'%')})}});
canvas.addEventListener('pointerup',e=>{if(!drag)return;let moved=drag.moved;drag=null;let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(moved){go(center);return}let h=hits.filter(a=>Math.abs(a.x-x)<=a.r&&Math.abs(a.cy-y)<=a.r).sort((a,b)=>Math.hypot(a.x-x,a.cy-y)-Math.hypot(b.x-x,b.cy-y))[0];if(h)group(h.items);else go(fromX(x))});
canvas.addEventListener('pointercancel',()=>{if(drag?.moved)go(center);drag=null});canvas.addEventListener('wheel',e=>{if(mode!=='near')return;e.preventDefault();go(center+Math.sign(e.deltaX||e.deltaY)*.65)},{passive:false});
let mobile=matchMedia('(max-width:700px)');mobile.addEventListener('change',setDetail);new ResizeObserver(draw).observe(canvas);document.fonts?.ready.then(draw);
try{if(sessionStorage.getItem('timelineAccess2061')==='yes')$('gate').hidden=true}catch{}
$('gateForm').onsubmit=e=>{e.preventDefault();if(Number($('pass').value)===2061){$('gate').hidden=true;try{sessionStorage.setItem('timelineAccess2061','yes')}catch{}}else $('err').textContent='Неверный код'};
layout();sync();


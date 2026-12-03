// 오늘 페이지 (#/today): 오늘의 기분 (days) + 날씨 표현 (weather). 매주 website-update 가 다음 7일치 기분을 더한다.
// 써먹을 표현은 2026-11-30에 없앴다: 오늘의 패턴 (progress/patterns.md → study.js) 이 대신한다.
// 날씨는 페이지가 Open-Meteo 에서 바로 가져오고, 표현은 아래 weather 모음에서 날씨에 맞게 고른다.
// 한국어 줄마다 *_en 이 있어야 한다 (흐리게 보이다가 누르면 보인다).
const TODAY = {
  "week": "2026-12-03 ~ 2026-12-09",
  "days": {
    "2026-11-07": {
      "mood": {
        "face": "( ˘▽˘)っ♨",
        "word": "개운하다",
        "meaning": "refreshed, feeling clean and light (after sleep, a bath, a good cry)",
        "sentence": "푹 자고 일어나서 몸이 개운해요",
        "sentence_en": "I slept deeply and woke up, so my body feels refreshed"
      }
    },
    "2026-11-08": {
      "mood": {
        "face": "(っ˘ω˘ς )",
        "word": "포근하다",
        "meaning": "cozy, soft and warm (a blanket, a mild winter day, a hug)",
        "sentence": "이불이 포근해서 일어나기 싫어요",
        "sentence_en": "The blanket is so cozy I don't want to get up"
      }
    },
    "2026-11-09": {
      "mood": {
        "face": "(・_・;)",
        "word": "막막하다",
        "meaning": "at a loss, not knowing where to even start",
        "sentence": "숙제가 너무 많아서 어디서부터 시작해야 할지 막막해요",
        "sentence_en": "There's so much homework I don't know where to start"
      }
    },
    "2026-11-10": {
      "mood": {
        "face": "(ﾉ≧∀≦)ﾉ",
        "word": "짜릿하다",
        "meaning": "thrilling, a tingly rush of excitement",
        "sentence": "롤러코스터가 떨어질 때 정말 짜릿했어요",
        "sentence_en": "When the roller coaster dropped, it was a real thrill"
      }
    },
    "2026-11-11": {
      "mood": {
        "face": "ヽ(°〇°)ﾉ",
        "word": "들뜨다",
        "meaning": "to be excited and restless, hard to sit still",
        "sentence": "오늘 수업이 있어서 아침부터 마음이 들떠요",
        "sentence_en": "I have a lesson today, so I've been excited since morning"
      }
    },
    "2026-11-12": {
      "mood": {
        "face": "(´ρ`)",
        "word": "출출하다",
        "meaning": "a little hungry, peckish (wanting a snack)",
        "sentence": "저녁 먹은 지 좀 돼서 출출해요",
        "sentence_en": "It's been a while since dinner, so I'm a bit peckish"
      }
    },
    "2026-11-13": {
      "mood": {
        "face": "(ᴗ˳ᴗ)",
        "word": "노곤하다",
        "meaning": "pleasantly tired and drowsy (after a long week, a warm bath)",
        "sentence": "한 주가 끝나서 몸이 노곤해요",
        "sentence_en": "The week is over, so I feel tired and drowsy"
      }
    },
    "2026-11-14": {
      "mood": {
        "face": "(-_-;)",
        "word": "찌뿌둥하다",
        "meaning": "stiff and heavy, not feeling right (body after sleeping badly, or gloomy weather)",
        "sentence": "어제 피클볼을 쳐서 그런지 몸이 찌뿌둥해요",
        "sentence_en": "Maybe because I played pickleball yesterday, my body feels stiff"
      }
    },
    "2026-11-15": {
      "mood": {
        "face": "(・・ ) ?",
        "word": "싱숭생숭하다",
        "meaning": "restless and unsettled, can't focus (mixed feelings, often on a Sunday evening)",
        "sentence": "주말이 끝나 가니까 마음이 싱숭생숭해요",
        "sentence_en": "The weekend is ending, so I feel restless"
      }
    },
    "2026-11-16": {
      "mood": {
        "face": "(｡•̀ᴗ-)",
        "word": "시원섭섭하다",
        "meaning": "bittersweet: relieved and a little sad at the same time (finishing something)",
        "sentence": "드라마를 다 봐서 시원섭섭해요",
        "sentence_en": "I finished the drama, so I feel relieved and a bit sad"
      }
    },
    "2026-11-17": {
      "mood": {
        "face": "(°ー°〃)",
        "word": "조마조마하다",
        "meaning": "nervous, on edge (waiting for a result, watching something risky)",
        "sentence": "시험 결과가 나올 때까지 조마조마해요",
        "sentence_en": "I'm on edge until the test results come out"
      }
    },
    "2026-11-18": {
      "mood": {
        "face": "(〃▽〃)",
        "word": "기대되다",
        "meaning": "to look forward to, can't wait",
        "sentence": "오늘 수업이 기대돼요",
        "sentence_en": "I'm looking forward to today's lesson"
      }
    },
    "2026-11-19": {
      "mood": {
        "face": "(*´▽`*)",
        "word": "설레다",
        "meaning": "to feel excited, fluttery (about something new)",
        "sentence": "새로운 걸 배울 때 설레요",
        "sentence_en": "I get excited when I learn something new"
      }
    },
    "2026-11-20": {
      "mood": {
        "face": "ヽ(>∀<☆)ノ",
        "word": "신나다",
        "meaning": "to be excited, in high spirits",
        "sentence": "금요일이라서 신나요",
        "sentence_en": "It's Friday, so I'm in a great mood"
      }
    },
    "2026-11-21": {
      "mood": {
        "face": "(￣ー￣)ゞ",
        "word": "귀찮다",
        "meaning": "to be a hassle, can't be bothered",
        "sentence": "추운 날에는 밖에 나가기 귀찮아요",
        "sentence_en": "On cold days I can't be bothered to go out"
      }
    },
    "2026-11-22": {
      "mood": {
        "face": "(｀へ´)",
        "word": "답답하다",
        "meaning": "to feel stuck, frustrated (can't get it out)",
        "sentence": "하고 싶은 말이 안 나와서 답답해요",
        "sentence_en": "The words I want to say won't come out, so it's frustrating"
      }
    },
    "2026-11-23": {
      "mood": {
        "face": "(´-ω-`)",
        "word": "지치다",
        "meaning": "to be worn out, exhausted",
        "sentence": "월요일에는 쉽게 지쳐요",
        "sentence_en": "I get worn out easily on Mondays"
      }
    },
    "2026-11-24": {
      "mood": {
        "face": "(•̀ᴗ•́)و",
        "word": "뿌듯하다",
        "meaning": "to feel proud, satisfied (with what you did)",
        "sentence": "숙제를 다 끝내면 뿌듯해요",
        "sentence_en": "I feel proud when I finish all my homework"
      }
    },
    "2026-11-25": {
      "mood": {
        "face": "(´・ω・`)",
        "word": "아쉽다",
        "meaning": "to be a shame, wish there were more",
        "sentence": "수업이 한 시간밖에 안 돼서 아쉬워요",
        "sentence_en": "It's a shame the lesson is only an hour"
      }
    },
    "2026-11-26": {
      "mood": {
        "face": "(˘ω˘)🏕",
        "word": "아늑하다",
        "meaning": "cozy, snug (a small warm room, a tent)",
        "sentence": "작은 방이지만 아늑해서 좋아요",
        "sentence_en": "It's a small room, but I like it because it's cozy"
      }
    },
    "2026-11-27": {
      "mood": {
        "face": "(￣ー￣;)",
        "word": "뻐근하다",
        "meaning": "stiff and sore (shoulders, neck, back)",
        "sentence": "오래 앉아 있었더니 어깨가 뻐근해요",
        "sentence_en": "I sat for a long time, and now my shoulders are stiff"
      }
    },
    "2026-11-28": {
      "mood": {
        "face": "(´-ω-`)",
        "word": "허전하다",
        "meaning": "to feel empty, like something is missing",
        "sentence": "수업이 없는 주말은 좀 허전해요",
        "sentence_en": "A weekend without a lesson feels a bit empty"
      }
    },
    "2026-11-29": {
      "mood": {
        "face": "(´；ω；`)",
        "word": "뭉클하다",
        "meaning": "touched, a lump in your throat",
        "sentence": "드라마 마지막 장면이 너무 뭉클했어요",
        "sentence_en": "The last scene of the drama was so touching"
      }
    },
    "2026-11-30": {
      "mood": {
        "face": "(；・∀・)",
        "word": "찝찝하다",
        "meaning": "uneasy, not quite right (a doubt that won't go away; also sticky, unclean)",
        "sentence": "숙제를 다 안 해서 좀 찝찝해요",
        "sentence_en": "I didn't finish my homework, so I feel a bit uneasy"
      }
    },
    "2026-12-01": {
      "mood": {
        "face": "(＞﹏＜)",
        "word": "벅차다",
        "meaning": "overwhelming, a lot to handle",
        "sentence": "이번 주는 일이 많아서 좀 벅차요",
        "sentence_en": "There's a lot of work this week, so it's a bit overwhelming"
      }
    },
    "2026-12-02": {
      "mood": {
        "face": "(°ロ°;)",
        "word": "긴장되다",
        "meaning": "to feel nervous",
        "sentence": "수업 전에는 아직도 조금 긴장돼요",
        "sentence_en": "I still get a little nervous before the lesson"
      }
    },
    "2026-12-03": {
      "mood": {
        "face": "(￣▽￣)ゞ",
        "word": "여유롭다",
        "meaning": "relaxed, having time to spare",
        "sentence": "이번 주는 수업이 없어서 좀 여유로워요",
        "sentence_en": "There's no lesson this week, so I have a bit of time to spare"
      }
    },
    "2026-12-04": {
      "mood": {
        "face": "(´-ω-`)",
        "word": "나른하다",
        "meaning": "drowsy and languid, heavy-bodied (a warm afternoon, after lunch)",
        "sentence": "점심을 먹고 나니까 너무 나른해요",
        "sentence_en": "After eating lunch I feel so drowsy"
      }
    },
    "2026-12-05": {
      "mood": {
        "face": "٩(ˊᗜˋ*)و",
        "word": "상쾌하다",
        "meaning": "fresh and invigorating (cold morning air, a morning run)",
        "sentence": "아침 공기가 차가워서 상쾌해요",
        "sentence_en": "The morning air is cold, so it feels refreshing"
      }
    },
    "2026-12-06": {
      "mood": {
        "face": "(っ´▽`)っ",
        "word": "느긋하다",
        "meaning": "unhurried, taking it easy",
        "sentence": "일요일 아침에는 느긋하게 커피를 마셔요",
        "sentence_en": "On Sunday mornings I drink coffee without rushing"
      }
    },
    "2026-12-07": {
      "mood": {
        "face": "(；´Д`)",
        "word": "정신없다",
        "meaning": "hectic, all over the place, no time to think",
        "sentence": "월요일이라서 아침부터 정신없어요",
        "sentence_en": "It's Monday, so it's been hectic since the morning"
      }
    },
    "2026-12-08": {
      "mood": {
        "face": "(•̀ᴗ•́)و",
        "word": "자신 있다",
        "meaning": "to feel confident",
        "sentence": "이번 주에는 실수를 많이 고쳐서 좀 자신 있어요",
        "sentence_en": "I fixed a lot of mistakes this week, so I feel a bit confident"
      }
    },
    "2026-12-09": {
      "mood": {
        "face": "(*´∀`)",
        "word": "반갑다",
        "meaning": "glad to see someone (again)",
        "sentence": "2주 만에 선생님을 만나서 반가워요",
        "sentence_en": "I'm glad to see my teacher after two weeks"
      }
    }
  },
  "weather": {
    "sun": [
      {
        "phrase": "하늘이 맑아서 기분이 좋아요",
        "en": "The sky is clear, so I'm in a good mood",
        "note": "맑다: 구름이 없다",
        "meaning": "clear (sky)"
      },
      {
        "phrase": "날씨가 선선해요",
        "en": "The weather is cool and pleasant",
        "note": "선선하다 (Anki)",
        "meaning": "cool, pleasantly fresh"
      },
      {
        "phrase": "날씨가 많이 풀렸어요",
        "en": "The weather has warmed up a lot",
        "note": "풀리다 (Anki): 추운 날씨가 따뜻해지다",
        "meaning": "(weather) to ease, warm up"
      },
      {
        "phrase": "일교차가 크니까 옷을 챙기세요",
        "en": "Big difference between day and night, so bring a layer",
        "note": "일교차, 챙기다 (Anki)",
        "meaning": "daily temperature range · bring along"
      }
    ],
    "cloud": [
      {
        "phrase": "하늘이 좀 흐려요",
        "en": "The sky is a bit cloudy",
        "note": "흐리다 (Anki)",
        "meaning": "cloudy, overcast"
      },
      {
        "phrase": "날씨가 습해서 답답해요",
        "en": "It's humid, so it feels stuffy",
        "note": "습하다, 답답하다 (Anki)",
        "meaning": "humid · stuffy, frustrating"
      },
      {
        "phrase": "흐리고 쌀쌀해요",
        "en": "It's cloudy and chilly",
        "note": "흐리다, 쌀쌀하다 (Anki)",
        "meaning": "cloudy · chilly"
      }
    ],
    "rain": [
      {
        "phrase": "비가 쏟아져요",
        "en": "It's pouring",
        "note": "쏟아지다 (Anki)",
        "meaning": "to pour down"
      },
      {
        "phrase": "비가 곧 그쳤으면 좋겠어요",
        "en": "I hope the rain stops soon",
        "note": "그치다 (Anki)",
        "meaning": "(rain) to stop"
      },
      {
        "phrase": "비 때문에 길이 미끄러워요",
        "en": "The roads are slippery because of the rain",
        "note": "미끄럽다 (Anki)",
        "meaning": "slippery"
      }
    ],
    "snow": [
      {
        "phrase": "길이 얼어서 미끄러워요",
        "en": "The roads are frozen and slippery",
        "note": "얼다, 미끄럽다 (Anki)",
        "meaning": "to freeze · slippery"
      },
      {
        "phrase": "눈이 오니까 옷을 껴입으세요",
        "en": "It's snowing, so wear extra layers",
        "note": "껴입다 (Anki)",
        "meaning": "to bundle up, wear layers"
      }
    ],
    "fog": [
      {
        "phrase": "하늘이 흐려서 앞이 잘 안 보여요",
        "en": "It's so hazy I can't see well ahead",
        "note": "흐리다 (Anki)",
        "meaning": "cloudy, hazy"
      }
    ],
    "storm": [
      {
        "phrase": "비가 쏟아지고 바람이 많이 불어요",
        "en": "It's pouring and very windy",
        "note": "쏟아지다 (Anki)",
        "meaning": "to pour down"
      }
    ],
    "cold": [
      {
        "phrase": "날씨가 쌀쌀해요",
        "en": "The weather is chilly",
        "note": "쌀쌀하다 (Anki)",
        "meaning": "chilly"
      },
      {
        "phrase": "기온이 많이 떨어졌어요",
        "en": "The temperature has dropped a lot",
        "note": "기온, 떨어지다 (Anki)",
        "meaning": "temperature · to drop"
      },
      {
        "phrase": "추우니까 따뜻하게 껴입으세요",
        "en": "It's cold, so bundle up warmly",
        "note": "껴입다 (Anki)",
        "meaning": "to bundle up, wear layers"
      },
      {
        "phrase": "너무 추워서 난방을 틀었어요",
        "en": "It was so cold I turned on the heating",
        "note": "난방 (Anki)",
        "meaning": "heating"
      }
    ]
  },
  "past": {
    "mood": [
      "상쾌하다",
      "후련하다",
      "흐뭇하다",
      "보람차다",
      "든든하다",
      "느긋하다",
      "산뜻하다",
      "홀가분하다",
      "차분하다",
      "나른하다",
      "흡족하다",
      "아리송하다",
      "대견하다",
      "개운하다",
      "포근하다",
      "막막하다",
      "짜릿하다",
      "들뜨다",
      "출출하다",
      "노곤하다",
      "찌뿌둥하다",
      "싱숭생숭하다",
      "시원섭섭하다",
      "조마조마하다",
      "두근거리다",
      "기대되다",
      "설레다",
      "신나다",
      "귀찮다",
      "답답하다",
      "지치다",
      "뿌듯하다",
      "아쉽다",
      "아늑하다",
      "뻐근하다",
      "허전하다",
      "뭉클하다",
      "찝찝하다",
      "벅차다",
      "긴장되다"
    ]
  }
};

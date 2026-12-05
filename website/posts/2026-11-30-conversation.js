// make_conversation.py 로 만든 글 (손으로 고치지 않기: website/conversations/ 의 JSON을 고치고 다시 실행)
post({
  "title": "주말에 푹 쉬었더니 많이 나았어요.",
  "date": "2026-11-30",
  "category": "conversation",
  "tags": [
    "추수감사절 주말",
    "이번 주 회화"
  ],
  "summary": "I rested well over the weekend, so I got a lot better.",
  "content": [
    {
      "talk": {
        "ladder": [
          {
            "date": "2026-11-30",
            "day": "월",
            "step": 1,
            "name": "따라 하기",
            "do": "Read it with the English. Play 전체 듣기 twice, then shadow each line 3× (천천히 first, then normal). Record one take, reading."
          },
          {
            "date": "2026-12-01",
            "day": "화",
            "step": 2,
            "name": "한국어 가리기",
            "do": "Listen once, then hide the Korean (tap 한국어 숨기기). Say it from memory with the English as the cue; peeking is fine. Record one take."
          },
          {
            "date": "2026-12-02",
            "day": "수",
            "step": 3,
            "name": "영어만 보고",
            "do": "Lesson day, short: look only at the English lines and say the Korean. Record one take. Try one line in tonight's lesson."
          },
          {
            "date": "2026-12-03",
            "day": "목",
            "step": 4,
            "name": "역할 연습",
            "do": "Play 내가 B (A speaks, you answer in the gaps), then 내가 A. Record both."
          },
          {
            "date": "2026-12-04",
            "day": "금",
            "step": 5,
            "name": "내 이야기로",
            "do": "No script. Change 1–2 details to your own life (place, time, reason, who), record it, then type the changed lines for Claude to check."
          }
        ],
        "lines": [
          {
            "who": "A",
            "ko": "주말 잘 보냈어요? 추수감사절이라 바빴겠어요.",
            "en": "Did you have a good weekend? You must have been busy with Thanksgiving.",
            "src": [
              "media/talk/2026-11-30/line01.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "네, 칠면조를 굽느라고 하루 종일 정신이 없었어요.",
            "en": "Yes, I was swamped all day roasting the turkey.",
            "src": [
              "media/talk/2026-11-30/line02.mp3"
            ]
          },
          {
            "who": "A",
            "ko": "와, 힘들었겠어요. 그래서 맛있었어요?",
            "en": "Wow, that must have been hard. So, was it good?",
            "src": [
              "media/talk/2026-11-30/line03.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "그냥 그럴 거라고 생각했는데 진짜 맛있는 거예요! 칠면조도 그렇고 감자도 그렇고 다 먹어 버렸어요.",
            "en": "I thought it would just be so-so, but it was really good! The turkey, the potatoes — I ate it all.",
            "src": [
              "media/talk/2026-11-30/line04.mp3"
            ]
          },
          {
            "who": "A",
            "ko": "어쩐지 얼굴이 좋아 보이더라고요. 감기는 다 나았어요?",
            "en": "No wonder you look well. Is your cold all better?",
            "src": [
              "media/talk/2026-11-30/line05.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "네, 주말에 푹 쉬었더니 많이 나았어요. 다음 주에는 피클볼 치러 가기로 했어요.",
            "en": "Yes, I rested well over the weekend, so I got a lot better. I decided to go play pickleball next week.",
            "src": [
              "media/talk/2026-11-30/line06.mp3"
            ]
          }
        ],
        "words": [
          {
            "ko": "정신이 없다",
            "en": "be swamped, have no time to think",
            "src": [
              "media/talk/2026-11-30/word01.mp3"
            ]
          },
          {
            "ko": "굽다 → 구워요",
            "en": "roast, bake (ㅂ irregular)",
            "src": [
              "media/talk/2026-11-30/word02.mp3"
            ]
          },
          {
            "ko": "어쩐지",
            "en": "no wonder (Anki trouble word)",
            "src": [
              "media/talk/2026-11-30/word03.mp3"
            ]
          },
          {
            "ko": "푹 쉬다",
            "en": "rest well, get a good rest",
            "src": [
              "media/talk/2026-11-30/word04.mp3"
            ]
          },
          {
            "ko": "낫다 → 나았어요",
            "en": "get better (ㅅ irregular)",
            "src": [
              "media/talk/2026-11-30/word05.mp3"
            ]
          },
          {
            "ko": "피클볼을 치다",
            "en": "play pickleball",
            "src": [
              "media/talk/2026-11-30/word06.mp3"
            ]
          }
        ],
        "grammar": [
          {
            "title": "#58 -느라(고)",
            "form": "V-느라(고)",
            "meaning": "because I was busy doing V (so something else suffered)",
            "notes": [
              "The result is a cost: no time, tired, couldn't do something else (정신이 없었어요, 못 했어요).",
              "Same subject in both halves, and only with verbs (not adjectives).",
              "❌ 비가 오느라고 못 갔어요 → ✅ 비가 와서 못 갔어요 (the rain isn't busy doing anything)."
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "요리하느라고 전화를 못 했어요.",
                "en": "I was cooking, so I couldn't call.",
                "src": [
                  "media/talk/2026-11-30/g1_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "#57 -았/었더니",
            "form": "V-았/었더니",
            "meaning": "I did V, and then (found / it resulted in) …",
            "notes": [
              "First half = something I did; second half = what I found or what happened because of it.",
              "Usually first person in the first half (푹 쉬었더니, 자막을 꺼 봤더니).",
              "❌ 친구가 푹 쉬었더니 … → say it about yourself, or use -(으)니까 for others."
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "자막을 꺼 봤더니 생각보다 잘 들리더라고요.",
                "en": "I tried turning off the subtitles, and it was easier to hear than I expected.",
                "src": [
                  "media/talk/2026-11-30/g2_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "#60 -아/어 버리다",
            "form": "V-아/어 버리다",
            "meaning": "V completely (with relief, regret, or 'oops, all gone')",
            "notes": [
              "다 먹어 버렸어요 = I ate the whole thing (it's gone now).",
              "Adds feeling to the plain past: 먹었어요 is neutral, 먹어 버렸어요 shows it's finished for good."
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "너무 맛있어서 다 먹어 버렸어요.",
                "en": "It was so good I ate all of it.",
                "src": [
                  "media/talk/2026-11-30/g3_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "듣기 패턴 · ~(으)ㄹ 거라고 생각했는데 ~는 거예요!",
            "form": "A/V-(으)ㄹ 거라고 생각했는데 A/V-(으)ㄴ/는 거예요!",
            "meaning": "I expected X, but it turned out Y! (storytelling surprise)",
            "notes": [
              "From the 계절 clip (listening step 3). -는 거예요! at the end makes it sound like you're telling a story.",
              "맛있다/재미있다 take -는: 맛있는 거예요, 재미있는 거예요."
            ],
            "kind": "listen",
            "examples": [
              {
                "ko": "별로일 거라고 생각했는데 진짜 재미있는 거예요!",
                "en": "I thought it'd be meh, but it was really fun!",
                "src": [
                  "media/talk/2026-11-30/g4_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "듣기 패턴 · N도 그렇고 N도 그렇고",
            "form": "N도 그렇고 N도 그렇고",
            "meaning": "X too, Y too — both / everything (listing things)",
            "notes": [
              "Lists two examples before a summary: 칠면조도 그렇고 감자도 그렇고 다 맛있었어요."
            ],
            "kind": "listen",
            "examples": [
              {
                "ko": "날씨도 그렇고 음식도 그렇고 다 좋았어요.",
                "en": "The weather, the food — everything was great.",
                "src": [
                  "media/talk/2026-11-30/g5_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "#61 -기로 하다",
            "form": "V-기로 하다 (했어요)",
            "meaning": "decide / agree to V",
            "notes": [
              "Use 했어요 for a plan you already decided: 피클볼 치러 가기로 했어요.",
              "갈 거예요 = I will go; 가기로 했어요 = it's settled (often agreed with someone)."
            ],
            "kind": "grammar",
            "examples": []
          }
        ],
        "audio": {
          "all": "media/talk/2026-11-30/all.mp3",
          "slow": "media/talk/2026-11-30/slow.mp3",
          "roleA": "media/talk/2026-11-30/role-A.mp3",
          "roleB": "media/talk/2026-11-30/role-B.mp3"
        }
      }
    },
    {
      "heading": "✍️ 내 버전 · step 5 (쇼핑 + 감기) · 12/05 (토)"
    },
    {
      "lines": [
        {
          "who": "A",
          "ko": "주말 잘 보내셨어요? 추수감사절이라 바빴겠어요.",
          "en": "Did you have a good weekend? You must have been busy with Thanksgiving.",
          "src": [
            "media/talk/2026-11-30/mine01.mp3"
          ]
        },
        {
          "who": "B",
          "ko": "네, 쇼핑을 많이 하느라고 정신이 없었어요.",
          "en": "Yes, I was swamped doing a lot of shopping.",
          "src": [
            "media/talk/2026-11-30/mine02.mp3"
          ]
        },
        {
          "who": "A",
          "ko": "와, 힘들었겠어요. 그래서 사람이 많았어요?",
          "en": "Wow, that must have been tiring. So, was it crowded?",
          "src": [
            "media/talk/2026-11-30/mine03.mp3"
          ]
        },
        {
          "who": "B",
          "ko": "사람이 엄청 많을 거라고 생각했는데 별로 없는 거예요! 백화점도 그렇고 마트도 그렇고 다 한산했어요. 그래서 선물을 미리 다 사 뒀어요.",
          "en": "I thought it would be packed, but there were hardly any people! The department store, the supermarket, all quiet. So I bought all the gifts in advance.",
          "src": [
            "media/talk/2026-11-30/mine04.mp3"
          ]
        },
        {
          "who": "A",
          "ko": "어쩐지 기분이 좋아 보이더라고요. 감기는 다 나았어요?",
          "en": "No wonder you look happy. Is your cold all better?",
          "src": [
            "media/talk/2026-11-30/mine05.mp3"
          ]
        },
        {
          "who": "B",
          "ko": "아니요, 하루 종일 쇼핑을 했더니 감기가 다시 심해졌어요. 다음 주에는 쉬기로 했어요.",
          "en": "No, I shopped all day, so my cold got worse again. I decided to rest next week.",
          "src": [
            "media/talk/2026-11-30/mine06.mp3"
          ]
        }
      ]
    }
  ]
});

// make_conversation.py 로 만든 글 (손으로 고치지 않기: website/conversations/ 의 JSON을 고치고 다시 실행)
post({
  "title": "다 먹고 나니까 기다린 게 하나도 안 아까웠어요",
  "date": "2026-12-14",
  "category": "conversation",
  "tags": [
    "줄 서는 햄버거 가게",
    "이번 주 회화"
  ],
  "summary": "Once I'd finished eating, I didn't regret the wait one bit.",
  "content": [
    {
      "talk": {
        "ladder": [
          {
            "date": "2026-12-14",
            "day": "월",
            "step": 1,
            "name": "따라 하기",
            "do": "Read it with the English. Play 전체 듣기 twice, then shadow each line 3× (천천히 first, then normal). Record one take, reading."
          },
          {
            "date": "2026-12-15",
            "day": "화",
            "step": 2,
            "name": "한국어 가리기",
            "do": "Listen once, then hide the Korean (tap 한국어 숨기기). Say it from memory with the English as the cue; peeking is fine. Record one take."
          },
          {
            "date": "2026-12-16",
            "day": "수",
            "step": 3,
            "name": "영어만 보고",
            "do": "Lesson day, short: look only at the English lines and say the Korean. Record one take. Try one line in tonight's lesson."
          },
          {
            "date": "2026-12-17",
            "day": "목",
            "step": 4,
            "name": "역할 연습",
            "do": "Play 내가 B (A speaks, you answer in the gaps), then 내가 A. Record both."
          },
          {
            "date": "2026-12-18",
            "day": "금",
            "step": 5,
            "name": "내 이야기로",
            "do": "No script. Change 1–2 details to your own life (place, time, reason, who), record it, then type the changed lines for Claude to check."
          }
        ],
        "lines": [
          {
            "who": "A",
            "ko": "주말에 그 햄버거 가게 갔다면서요? 어땠어요?",
            "en": "I heard you went to that burger place on the weekend? How was it?",
            "src": [
              "media/talk/2026-12-14/line01.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "항상 가 보고 싶었는데, 이번에 처음 가 봤어요. 근데 막상 가 보니까 줄이 엄청 긴 거예요!",
            "en": "I'd always wanted to go, and this was my first time. But when I actually got there, the line was huge!",
            "src": [
              "media/talk/2026-12-14/line02.mp3"
            ]
          },
          {
            "who": "A",
            "ko": "아, 거기 얼마 전에 TV에 나왔대요.",
            "en": "Oh, apparently it was on TV not long ago.",
            "src": [
              "media/talk/2026-12-14/line03.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "아, 어쩐지 사람이 많더라고요. 한 시간이나 기다려야 해서 하마터면 그냥 집에 갈 뻔했어요.",
            "en": "Oh, no wonder it was so crowded. We had to wait a whole hour, so I almost just went home.",
            "src": [
              "media/talk/2026-12-14/line04.mp3"
            ]
          },
          {
            "who": "A",
            "ko": "그래도 기다린 보람이 있었어요?",
            "en": "Was it worth the wait, though?",
            "src": [
              "media/talk/2026-12-14/line05.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "네, 먹어 보니까 진짜 맛있더라고요. 다 먹고 나니까 기다린 게 하나도 안 아까웠어요. 근데 주말에는 북적이니까 평일에 가 보세요.",
            "en": "Yes, once I tried it, it was really good. After I'd finished, I didn't regret the wait at all. But it's packed on weekends, so go on a weekday.",
            "src": [
              "media/talk/2026-12-14/line06.mp3"
            ]
          }
        ],
        "words": [
          {
            "ko": "줄이 길다",
            "en": "the line is long",
            "src": [
              "media/talk/2026-12-14/word01.mp3"
            ]
          },
          {
            "ko": "어쩐지",
            "en": "no wonder (your trouble word)",
            "src": [
              "media/talk/2026-12-14/word02.mp3"
            ]
          },
          {
            "ko": "하마터면 ~(으)ㄹ 뻔했어요",
            "en": "I almost … (#47)",
            "src": [
              "media/talk/2026-12-14/word03.mp3"
            ]
          },
          {
            "ko": "기다린 보람이 있다",
            "en": "be worth the wait",
            "src": [
              "media/talk/2026-12-14/word04.mp3"
            ]
          },
          {
            "ko": "아깝다",
            "en": "feel wasted, regret (time, money)",
            "src": [
              "media/talk/2026-12-14/word05.mp3"
            ]
          },
          {
            "ko": "북적이다",
            "en": "be crowded, bustling",
            "src": [
              "media/talk/2026-12-14/word06.mp3"
            ]
          }
        ],
        "grammar": [
          {
            "title": "#63 · 먹어 보니까 vs 다 먹고 나니까",
            "form": "V-아/어 보니까 · V-고 나니까",
            "meaning": "when I tried V, I found … · once V was finished, I found …",
            "notes": [
              "먹어 보니까 = while trying it you discover the taste: 먹어 보니까 맛있더라고요.",
              "다 먹고 나니까 = after it's over, how you feel about it: 다 먹고 나니까 배가 불렀어요 / 안 아까웠어요.",
              "❌ 다 먹고 나니까 맛있더라고요 → ✅ 먹어 보니까 맛있더라고요 (your 4-3-2, 12-13)"
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "영화를 다 보고 나니까 기분이 좋아졌어요.",
                "en": "Once I'd finished the movie, I felt better.",
                "src": [
                  "media/talk/2026-12-14/g1_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "#64 · -아/어서 (cause) vs -(으)니까 (advice)",
            "form": "A/V-아/어서 … · A/V-(으)니까 …(으)세요",
            "meaning": "plain cause → -아/어서 · a reason for advice or a suggestion → -(으)니까 (P8)",
            "notes": [
              "기다려야 해서 집에 갈 뻔했어요: just the cause → -아/어서.",
              "북적이니까 평일에 가 보세요: reason + advice → -(으)니까. -아/어서 can't take -세요.",
              "❌ 그래서 꼭 가 보세요 → ✅ 그러니까 꼭 가 보세요 (12-13)"
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "오늘 추우니까 따뜻하게 입으세요.",
                "en": "It's cold today, so dress warmly.",
                "src": [
                  "media/talk/2026-12-14/g2_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "#47 · 하마터면 -(으)ㄹ 뻔했어요",
            "form": "(하마터면) V-(으)ㄹ 뻔했다",
            "meaning": "I almost V'd (but didn't)",
            "notes": [
              "For an event that nearly happened, not for feelings: ❌ 창피할 뻔했어요.",
              "하마터면 adds 'phew, that was close'."
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "늦잠을 자서 하마터면 비행기를 놓칠 뻔했어요.",
                "en": "I overslept and almost missed my flight.",
                "src": [
                  "media/talk/2026-12-14/g3_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "듣기 패턴 · 막상 가 보니까 ~는 거예요!",
            "form": "막상 V-아/어 보니까 A/V-(으)ㄴ/는 거예요!",
            "meaning": "when I actually got there, (surprise!) …",
            "notes": [
              "From the 부모님 clip (step 3): -는 거예요! is the storytelling surprise ending, said with a falling tone.",
              "Adjectives: 긴 거예요, 많은 거예요 · verbs and 있다/없다: 오는 거예요, 없는 거예요."
            ],
            "kind": "listen",
            "examples": [
              {
                "ko": "막상 가 보니까 문이 닫혀 있는 거예요!",
                "en": "When I actually got there, it was closed!",
                "src": [
                  "media/talk/2026-12-14/g4_01.mp3"
                ]
              }
            ]
          }
        ],
        "audio": {
          "all": "media/talk/2026-12-14/all.mp3",
          "slow": "media/talk/2026-12-14/slow.mp3",
          "roleA": "media/talk/2026-12-14/role-A.mp3",
          "roleB": "media/talk/2026-12-14/role-B.mp3"
        }
      }
    }
  ]
});

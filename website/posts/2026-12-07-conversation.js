// make_conversation.py 로 만든 글 (손으로 고치지 않기: website/conversations/ 의 JSON을 고치고 다시 실행)
post({
  "title": "사람이 많을 거라고 생각했는데 별로 없는 거예요!",
  "date": "2026-12-07",
  "category": "conversation",
  "tags": [
    "크리스마스 쇼핑 주말",
    "이번 주 회화"
  ],
  "summary": "I thought it would be crowded, but there was hardly anyone!",
  "content": [
    {
      "talk": {
        "ladder": [
          {
            "date": "2026-12-07",
            "day": "월",
            "step": 1,
            "name": "따라 하기",
            "do": "Read it with the English. Play 전체 듣기 twice, then shadow each line 3× (천천히 first, then normal). Record one take, reading."
          },
          {
            "date": "2026-12-08",
            "day": "화",
            "step": 2,
            "name": "한국어 가리기",
            "do": "Listen once, then hide the Korean (tap 한국어 숨기기). Say it from memory with the English as the cue; peeking is fine. Record one take."
          },
          {
            "date": "2026-12-09",
            "day": "수",
            "step": 3,
            "name": "영어만 보고",
            "do": "Lesson day, short: look only at the English lines and say the Korean. Record one take. Try one line in tonight's lesson."
          },
          {
            "date": "2026-12-10",
            "day": "목",
            "step": 4,
            "name": "역할 연습",
            "do": "Play 내가 B (A speaks, you answer in the gaps), then 내가 A. Record both."
          },
          {
            "date": "2026-12-11",
            "day": "금",
            "step": 5,
            "name": "내 이야기로",
            "do": "No script. Change 1–2 details to your own life (place, time, reason, who), record it, then type the changed lines for Claude to check."
          }
        ],
        "lines": [
          {
            "who": "A",
            "ko": "주말 잘 보냈어요? 크리스마스 쇼핑 갔다면서요?",
            "en": "Did you have a good weekend? I heard you went Christmas shopping?",
            "src": [
              "media/talk/2026-12-07/line01.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "네, 토요일에 백화점에 갔거든요. 근데 사람이 엄청 많을 거라고 생각했는데 별로 없는 거예요!",
            "en": "Yes, I went to the department store on Saturday. But I thought it'd be packed, and there was hardly anyone!",
            "src": [
              "media/talk/2026-12-07/line02.mp3"
            ]
          },
          {
            "who": "A",
            "ko": "와, 운이 좋았네요. 그럼 선물은 다 산 거네요?",
            "en": "Wow, lucky you. So you've bought all the gifts, then?",
            "src": [
              "media/talk/2026-12-07/line03.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "아니요, 아직 반밖에 못 샀어요. 살 거 리스트를 미리 만들어 둘걸 그랬어요.",
            "en": "No, I've only bought half. I should have made a shopping list in advance.",
            "src": [
              "media/talk/2026-12-07/line04.mp3"
            ]
          },
          {
            "who": "A",
            "ko": "하루 종일 돌아다녔으면 힘들었겠어요.",
            "en": "If you walked around all day, it must have been tiring.",
            "src": [
              "media/talk/2026-12-07/line05.mp3"
            ]
          },
          {
            "who": "B",
            "ko": "네, 너무 오래 걸어 가지고 다리가 뻐근하더라고요. 그래도 여자친구 코트는 미리 사 뒀어요. 어땠어요, 주말은?",
            "en": "Yes, I walked so long that my legs got stiff. Still, I bought my girlfriend's coat ahead of time. How was your weekend?",
            "src": [
              "media/talk/2026-12-07/line06.mp3"
            ]
          }
        ],
        "words": [
          {
            "ko": "갔다면서요?",
            "en": "I heard that …, right? (checking something you heard)",
            "src": [
              "media/talk/2026-12-07/word01.mp3"
            ]
          },
          {
            "ko": "반밖에 못 사다",
            "en": "only manage to buy half (밖에 + negative)",
            "src": [
              "media/talk/2026-12-07/word02.mp3"
            ]
          },
          {
            "ko": "돌아다니다",
            "en": "walk around, go from place to place",
            "src": [
              "media/talk/2026-12-07/word03.mp3"
            ]
          },
          {
            "ko": "뻐근하다",
            "en": "stiff, achy (your pinned word, 12-06)",
            "src": [
              "media/talk/2026-12-07/word04.mp3"
            ]
          },
          {
            "ko": "미리 사 두다",
            "en": "buy in advance (#46)",
            "src": [
              "media/talk/2026-12-07/word05.mp3"
            ]
          },
          {
            "ko": "리스트를 만들다",
            "en": "make a list",
            "src": [
              "media/talk/2026-12-07/word06.mp3"
            ]
          }
        ],
        "grammar": [
          {
            "title": "P5 · ~(으)ㄹ 거라고 생각했는데 ~는 거예요!",
            "form": "A/V-(으)ㄹ 거라고 생각했는데 A/V-(으)ㄴ/는 거예요!",
            "meaning": "I expected X, but it turned out Y! (story surprise)",
            "notes": [
              "Say what you expected, then the surprise; -는 거예요! makes it sound like a story you're telling.",
              "없다/있다 take -는: 없는 거예요, 있는 거예요."
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "비쌀 거라고 생각했는데 생각보다 싼 거예요!",
                "en": "I thought it'd be expensive, but it was cheaper than I expected!",
                "src": [
                  "media/talk/2026-12-07/g1_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "P6 · 미리 -아/어 둘걸 그랬어요 / 미리 -아/어 뒀어요",
            "form": "미리 V-아/어 두다 (#46) · V-(으)ㄹ걸 그랬다 (#40)",
            "meaning": "do V in advance (so it's ready) · I should have done V",
            "notes": [
              "미리 sits right before the verb: 미리 만들어 둘걸, 미리 사 뒀어요.",
              "❌ 진작 만들걸 → ✅ 미리 만들어 둘걸 (it's about being ready in advance).",
              "-(으)ㄹ걸 그랬어요 = regret about yourself only."
            ],
            "kind": "grammar",
            "examples": [
              {
                "ko": "알람을 두 개 맞춰 둘걸 그랬어요.",
                "en": "I should have set two alarms.",
                "src": [
                  "media/talk/2026-12-07/g2_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "듣기 패턴 · ~거든요. 근데 ~는 거예요!",
            "form": "V-았/었거든요. 근데 …는 거예요!",
            "meaning": "set up the story (-거든요), then the twist",
            "notes": [
              "From the 점심 clip (step 3). -거든요 here means 'so, here's the background', not a reason."
            ],
            "kind": "listen",
            "examples": [
              {
                "ko": "어제 일찍 잤거든요. 근데 새벽에 눈이 떠지는 거예요!",
                "en": "I went to bed early last night. But I woke up at dawn!",
                "src": [
                  "media/talk/2026-12-07/g3_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "듣기 패턴 · ~아/어 가지고",
            "form": "V-아/어 가지고",
            "meaning": "spoken 'so / because' (= -아/어서)",
            "notes": [
              "Very common in speech: 걸어 가지고 = 걸어서. Not for commands or suggestions (same as -아/어서)."
            ],
            "kind": "listen",
            "examples": [
              {
                "ko": "너무 피곤해 가지고 일찍 잤어요.",
                "en": "I was so tired that I went to bed early.",
                "src": [
                  "media/talk/2026-12-07/g4_01.mp3"
                ]
              }
            ]
          },
          {
            "title": "듣기 패턴 · 그럼 ~는 거네요? / 어땠어요, N는?",
            "form": "그럼 V-(으)ㄴ 거네요? · 어땠어요, N은/는?",
            "meaning": "check what the other person means · ask back",
            "notes": [
              "Conversation moves: react and check (그럼 다 산 거네요?), then turn it back (어땠어요, 주말은?)."
            ],
            "kind": "listen",
            "examples": [
              {
                "ko": "그럼 이제 다 나은 거네요?",
                "en": "So you're all better now?",
                "src": [
                  "media/talk/2026-12-07/g5_01.mp3"
                ]
              }
            ]
          }
        ],
        "audio": {
          "all": "media/talk/2026-12-07/all.mp3",
          "slow": "media/talk/2026-12-07/slow.mp3",
          "roleA": "media/talk/2026-12-07/role-A.mp3",
          "roleB": "media/talk/2026-12-07/role-B.mp3"
        }
      }
    }
  ]
});

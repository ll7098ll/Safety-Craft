import { sounds } from '../audio/SoundManager.js';

export class QuizSystem {
  constructor() {
    this.questions = [
      {
        question: "1. 텐트 안이 춥다고 숯불이나 연료를 태우는 난로를 사용해도 될까요?",
        options: [
          { text: "O (따뜻하니까 문을 닫고 켜둔다)", correct: false },
          { text: "X (일산화탄소 중독 위험! 텐트 안 난로 절대 금지)", correct: true }
        ],
        explanation: "일산화탄소는 색과 냄새가 없어요. 텐트 안에서는 숯불·연료식 난방기구 대신 침낭 등 안전한 보온용품을 사용해요. 환기창이나 경보기가 있어도 숯불 사용은 안 돼요!"
      },
      {
        question: "2. 텐트 안에 일산화탄소가 의심되거나 경보기가 울릴 때 가장 안전한 행동은?",
        options: [
          { text: "직접 텐트 안으로 들어가 난로를 치운다", correct: false },
          { text: "야외로 대피해 어른에게 알리고 119에 신고한다. 구조대가 허락하기 전까지 들어가지 않는다.", correct: true }
        ],
        explanation: "위험을 직접 해결하려 하지 말고 신선한 공기가 있는 야외로 피하세요. 119에 신고하고 구조대의 안내를 기다려요. 경보기는 위험을 알려 줄 뿐 가스를 없애지 못해요."
      },
      {
        question: "3. 가스버너로 고기를 구울 때, 버너보다 훨씬 커다란 '과대 불판'을 사용하면 어떻게 될까요?",
        options: [
          { text: "고기를 많이 구울 수 있어서 아주 좋다", correct: false },
          { text: "열기가 부탄가스통을 가열해 폭발할 수 있어 위험하다", correct: true }
        ],
        explanation: "불판이 부탄가스 덮개를 덮으면 내부 온도가 치솟아 캔이 펑 터질 수 있어요! 반드시 버너 크기에 알맞은 불판을 써야 합니다."
      },
      {
        question: "4. 바비큐를 마친 뒤 모닥불/화로대 불씨는 어떻게 정리해야 안전할까요?",
        options: [
          { text: "어차피 밤이니까 그냥 두고 잠자리에 든다", correct: false },
          { text: "물을 듬뿍 붓고 소화기를 확인하여 잔불까지 완전히 끈다", correct: true }
        ],
        explanation: "작은 불씨도 밤사이 부는 바람을 타고 산불로 번질 수 있어요. 물을 충분히 붓고 흙으로 덮어 열기가 완전히 사라질 때까지 확인해야 합니다."
      }
    ];

    this.currentIndex = 0;
    this.score = 0;
  }

  getCurrentQuestion() {
    return this.questions[this.currentIndex] || null;
  }

  answer(optionIndex) {
    const q = this.getCurrentQuestion();
    if (!q) return null;

    const opt = q.options[optionIndex];
    if (opt.correct) {
      sounds.playDing();
      this.score++;
      return {
        correct: true,
        explanation: q.explanation,
        isLast: this.currentIndex === this.questions.length - 1
      };
    } else {
      sounds.playBuzzer();
      return {
        correct: false,
        explanation: q.explanation,
        isLast: false
      };
    }
  }

  nextQuestion() {
    this.currentIndex++;
    return this.getCurrentQuestion();
  }

  reset() {
    this.currentIndex = 0;
    this.score = 0;
  }
}

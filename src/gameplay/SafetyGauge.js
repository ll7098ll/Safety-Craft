import { sounds } from '../audio/SoundManager.js';
import { isInTentArea } from './coSafety.js';

export class SafetyGauge {
  constructor() {
    this.score = 25; // 시작 점수 (캠핑장에 위험요소 가득)
    this.maxScore = 100;

    // 위험 인자 (0 ~ 100%)
    this.coDanger = 85;      // 텐트 내 일산화탄소 위험
    this.fireDanger = 70;    // 과대불판 및 잔불 위험
    this.tripDanger = 60;    // 야간 스트링 발걸림 위험
    this.wildlifeDanger = 65;// 음식물 방치 야생동물 위험

    this.alarmCooldown = 0;
    this.coExposed = false;
  }

  addScore(amount) {
    this.score = Math.min(this.maxScore, this.score + amount);
  }

  update(delta, playerPos, campingObjects) {
    // The simulated hazard remains until responders clear the area. An alarm
    // detects CO; it does not remove it. Exposure UI only applies near the tent.
    this.coExposed = !campingObjects.coRespondersCleared && isInTentArea(playerPos);
    if (campingObjects.coRespondersCleared) {
      this.coDanger = 0;
    } else if (this.coExposed) {
      this.coDanger = Math.min(100, this.coDanger + delta * 15);
      this.alarmCooldown -= delta;
      if (this.alarmCooldown <= 0) {
        sounds.playAlarm();
        this.alarmCooldown = 1.8;
      }
    }

    // 화재 위험
    if (campingObjects.isCampfireExtinguished && campingObjects.isOverheatingPanFixed) {
      this.fireDanger = 0;
    }

    // 발걸림 위험
    const glowCount = campingObjects.strings.filter(s => s.glowGuard.visible).length;
    this.tripDanger = Math.max(0, 60 - glowCount * 15);

    // 야생동물 위험
    if (campingObjects.isFoodPackedInCooler) {
      this.wildlifeDanger = 0;
    }
  }

  getTotalSafetyPercent() {
    return Math.round(this.score);
  }
}

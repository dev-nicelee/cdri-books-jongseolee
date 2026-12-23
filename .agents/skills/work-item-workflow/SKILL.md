---
name: work-item-workflow
description: Plane 워크아이템 하나를 골라 피그마를 확인하고, FSD 레이어 배치를 정한 뒤 구현하고 검증해서 PR로 넘기는 구현 흐름. 워크아이템을 구현하기 시작할 때 사용한다.
---

# 워크아이템 구현 흐름

레이어 분류는 공식 FSD 스킬 `feature-sliced-design`을 따른다.
- 저장소 안 위치: `.agents/skills/feature-sliced-design/SKILL.md`
- 공식 저장소: https://github.com/feature-sliced/skills

## 흐름

1. Plane에서 워크아이템 하나를 선택한다.
2. 해당 워크아이템의 피그마 디자인을 확인한다.
3. 워크아이템 요구사항과 피그마를 보고 구현할 컴포넌트와 모듈을 나열한다.
4. 공식 FSD 스킬 `feature-sliced-design`의 레이어 분류 기준을 따라 각 컴포넌트를 배치한다.
   - 데이터 모델은 `entities`
   - 사용자 행위는 `features`
   - 페이지 조립은 `pages`
   - 여러 곳에서 재사용하는 조합 UI는 `widgets`
   - 앱 초기화는 `app`
   - 공통 유틸은 `shared`
5. 배치 판단 결과를 구현 전에 짧게 명시한다.
6. 구현한다.
7. Steiger로 FSD 규칙 위반 여부를 검증하고, 타입 검사, 린트, 빌드를 통과시킨다.
8. PR을 만들고 종서님이 직접 읽고 검토한다.

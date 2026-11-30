# Brick Instruction Works — 사용 설명서

**Brick Instruction Works**는 BrickLink Studio(`.io`) 및 LDraw(`.ldr` / `.mpd`) 브릭 모델을 브라우저에서 바로 깔끔하고 조립하기 쉬운 출판 수준의 설명서로 변환합니다. 모든 카메라 각도, 표시 오프셋, 콜아웃, 페이지 나누기가 페이지 인덱스가 아닌 안정적인 의미적 단계 ID에 고정되므로, 앞선 단계를 수정하거나 업데이트된 모델을 다시 가져와도 이후 페이지가 흐트러지지 않습니다.

> **라이브 웹 앱:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **언어:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · **한국어** · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Brick Instruction Works 실시간 작업 공간의 앞표지 페이지](../../../images/guide/desktop/cover-page.png)

---

## 시작하기

작업 공간을 익히고, 브릭 모델을 불러오며, 단계 생성 방식을 선택하고, 설명서 페이지를 부드럽게 탐색해 보세요.

- [시작 화면 및 작업 공간 둘러보기](./getting-started/welcome-and-workspace.md) — 시작 화면, 도킹된 사이드 메뉴, 상단 작업 표시줄, 하단 독을 알아봅니다.
- [모델 가져오기 및 가져오기 마법사](./getting-started/importing-models.md) — `.io`, `.ldr`, `.mpd`, `.biw` 파일 열기, 누락된 부품 처리, 프로젝트 기본값 검토를 다룹니다.
- [단계 생성 및 분할](./getting-started/step-generation.md) — 대형 모델을 섹션으로 구성하고, 기존 `STEP` 마커를 유지하며, 미니피겨 조립을 설정합니다.
- [페이지 및 단계 탐색](./getting-started/navigating-pages.md) — 페이지 넘기기, 스와이프, 확대/축소, 페이지 및 단계 개요를 통한 빠른 이동을 익힙니다.

## 설명서 편집하기

이후 페이지에 영향을 주지 않고 개별 단계, 카메라, 부품 및 대표 페이지를 비파괴적으로 다듬습니다.

- [단계 카메라 및 프레이밍](./editing/camera-and-framing.md) — 실시간 3D 드래그 회전, `−90°` / `+90°` 회전, 밑면 뒤집기, 프레이밍 모드 및 여러 단계에 카메라 적용을 다룹니다.
- [페이지 나누기, 병합 및 단계 메모](./editing/page-breaks-and-layout.md) — 페이지 나누기 고정, 단계 병합, 단계 메모 및 콜아웃 추가 방법을 알아봅니다.
- [부품, 오프셋, 화살표 및 힌지](./editing/parts-and-offsets.md) — 3D에서 부품 선택, 분해 `X/Y/Z` 오프셋 미세 조정, 배치 화살표 전환, 힌지 관절 조정 및 단계 분할을 다룹니다.
- [앞표지 및 조립 완료 페이지](./editing/cover-and-complete-pages.md) — 대표 렌더링 프레이밍과 제목, 부제목, 제작자 로고 사용자 지정을 알아봅니다.

## 스타일 및 페이지 레이아웃

공식 설명서 규격을 따르거나 나만의 시각적 스타일, 용지 형식 및 부품 목록(BOM)을 구성해 보세요.

- [테마 및 시각 스타일](./styling-and-layout/themes-and-styles.md) — 기본 제공 프리셋, 테마 편집기, 배경, 타이포그래피, 렌더링 스타일 및 `.biwtheme` 파일을 다룹니다.
- [페이지 설정 및 소책자 레이아웃](./styling-and-layout/page-setup.md) — 용지 크기, 스마트 자동 그리드, 단계 구분선, 무문자 모드, 소책자 페이지 번호, 포함 페이지 및 단계 범위 그룹을 설정합니다.
- [부품 목록(BOM) 설정](./styling-and-layout/parts-list-bom.md) — 그리드 대 표 레이아웃, 자동 타일 크기 조정, 정렬, 부품 ID 및 색상 견본을 구성합니다.

## 라이브러리, 프로젝트 및 내보내기

로컬 LDraw 부품 라이브러리를 관리하고, 휴대용 프로젝트를 저장하며, 인쇄용 또는 대화형 설명서를 내보냅니다.

- [브릭 라이브러리](./library-and-export/bricks-library.md) — 약 27,000개 이상의 부품 검색, 대화형 3D 부품 미리보기, 스타터 팩 및 로컬 `.zip` / `.dat` 파일 가져오기를 다룹니다.
- [내보내기 및 인쇄](./library-and-export/exporting-and-printing.md) — 스트리밍 PDF 1.4, 오프라인 대화형 3D HTML 뷰어, 브라우저 인쇄 및 LDraw `.mpd` / Studio `.io` 내보내기를 알아봅니다.
- [프로젝트 저장 및 스마트 다시 가져오기](./library-and-export/saving-and-reimporting.md) — 브라우저 자동 저장, 휴대용 `.biw` 파일 및 편집 내용을 유지한 채 수정된 모델을 다시 가져오는 방법을 다룹니다.

## 설정 및 참고 자료

작업 공간 기본값을 맞춤 설정하고, 키보드 및 터치 조작을 익히며, 모델 진단을 해결합니다.

- [앱 설정](./reference/app-settings.md) — 새 설명서 기본값, 가져오기 마법사 정책, 외관, 기본 제작자 로고, 측정 단위 및 누락 부품 정책을 설정합니다.
- [키보드 단축키](./reference/keyboard-shortcuts.md) — 단축키 사용자 지정 및 Windows/Linux·macOS 전체 기본 키맵을 확인합니다.
- [모바일 및 터치 사용성](./reference/mobile-and-touch.md) — 간결한 스마트폰/태블릿 UI, 빠른 핀치 화면 맞춤, 스와이프 페이지 넘기기 및 iOS Safari 팁을 알아봅니다.
- [문제 해결 및 모델 문제](./reference/troubleshooting.md) — 공중에 뜬 부품이나 누락된 부품 검사, 인쇄 배율 경고 및 설명서 스크린샷 새로 고침을 다룹니다.

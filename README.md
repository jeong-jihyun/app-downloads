# 앱 다운로드 모음

실행파일·안드로이드 APK·iOS·크롬 확장 프로그램 등 앱 설치 파일을 모아 두는 저장소입니다.

- 홈페이지: https://jeong-jihyun.github.io/app-downloads/
- 포트폴리오(Portfolio Studio)의 프로젝트 화면에 이 목록이 다운로드 버튼으로 표시됩니다.

## 파일 올리는 방법

1. 홈페이지 아래 **파일 올리기**에서 앱과 버전을 고르고 **GitHub에서 올리기**를 누릅니다.
2. 열린 릴리스 화면에 파일을 끌어다 놓고 **Publish release**를 누릅니다.
3. 몇 분 뒤 GitHub Actions가 `downloads.json`을 갱신하고 홈페이지를 다시 배포합니다.

릴리스 태그 규칙은 `<앱 id>-v<버전>`입니다(예: `crypto-paper-trader-v1.2.0`). 앱 id는 `apps.json`에 있어요.

## 파일 종류 구분 (확장자 기준)

| 확장자 | 표시 |
|---|---|
| .apk .aab | 안드로이드 |
| .ipa | iOS |
| .exe .msi .msix | 윈도우 |
| .dmg .pkg | 맥 |
| .AppImage .deb .rpm | 리눅스 |
| .crx, 이름에 chrome·extension이 들어간 .zip | 크롬 확장 |
| 그 밖의 .zip | 압축 파일 |

## 파일 구성

- `apps.json` — 앱 목록(id·이름·포트폴리오 주소)
- `downloads.json` — 릴리스에서 자동 생성되는 다운로드 목록(직접 고치지 않음)
- `scripts/build-downloads.mjs` — 목록 생성 스크립트
- `.github/workflows/update-downloads.yml` — 릴리스가 바뀌거나 6시간마다 목록 갱신 + 홈페이지 배포

# Obsidian Text Converter

HWP(한글) 문서와 Scrivener 프로젝트를 Obsidian 환경으로 손쉽게 이전할 수 있도록 도와주는 마크다운 변환 플러그인입니다.

## 🚀 주요 기능

* **HWP/HWPX 문서 변환**: HWP 및 HWPX 파일 내부의 텍스트를 추출하여 옵시디언 마크다운 문서로 변환합니다.
* **Scrivener 프로젝트 변환**: Scrivener(`.scriv`) 프로젝트의 바인더 구조(폴더 및 파일 계층)와 내부 RTF 텍스트를 그대로 옵시디언 마크다운 구조로 가져옵니다.
* **외부 파일 가져오기 (Import)**: 옵시디언 외부에 있는 파일들을 OS 파일 선택 다이얼로그를 통해 간편하게 옵시디언 내부로 불러와 변환할 수 있습니다.
* **Vault 내부 파일 변환 (Context Menu)**: 옵시디언 보관함(Vault) 내부에 이미 들어있는 파일이나 폴더를 우클릭하여 즉시 변환할 수 있습니다.

## 📖 사용 방법

### 1. 외부 파일 불러오기
* **리본 메뉴(좌측 아이콘)**: 좌측 리본(사이드바)에 있는 **Import HWP/HWPX** 아이콘이나 **Import Scrivener** 아이콘을 클릭합니다.
* **명령어 팔레트 (`Ctrl/Cmd + P`)**:
    * `Import External HWP/HWPX Document` 실행
    * `Import External Scrivener Project` 실행
* 파일 선택기 창이 뜨면 원하는 파일을 선택하고, 옵시디언 내에서 저장될 대상 폴더를 지정합니다.

### 2. Vault 내부 파일 우클릭 변환
* 파일 탐색기에서 `.hwp`, `.hwpx` 파일 또는 `.scriv` 폴더를 마우스 우클릭합니다.
* 컨텍스트 메뉴에서 **Convert to Markdown** 또는 **Convert Scrivener to Markdown**을 선택합니다.
* 원본이 있는 폴더에 마크다운 문서가 자동 생성됩니다.

## 🛠️ 수동 설치 방법

1. GitHub의 [Releases](https://github.com/YourUsername/obsidian-text-converter/releases) 페이지에서 최신 버전의 `main.js`와 `manifest.json` 파일을 다운로드합니다.
2. 옵시디언 볼트 폴더 내의 `.obsidian/plugins/` 경로에 `obsidian-text-converter`라는 새 폴더를 생성합니다.
3. 생성한 폴더 안에 다운로드한 파일들을 넣습니다.
4. 옵시디언의 **설정 > 커뮤니티 플러그인** 탭에서 **새로고침** 버튼을 누른 후, 플러그인을 활성화합니다.

*(또는 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 플러그인을 사용하여 Github Repository 주소를 통해 간편하게 베타 버전을 설치할 수 있습니다.)*

## ⚠️ 주의 사항 / 제약 사항

* **데스크탑 전용**: 이 플러그인은 외부 파일 선택을 위해 Electron 환경을 사용하므로, 데스크탑(PC/Mac)에서만 정상 작동합니다. (모바일 미지원)
* **텍스트 위주 추출**: HWP/HWPX 및 Scrivener 변환 시 텍스트 콘텐츠를 위주로 추출합니다. 복잡한 서식, 표, 또는 이미지는 완벽하게 변환되지 않을 수 있습니다.
* **이름 충돌 방지**: 변환 시 동일한 이름의 파일이 존재할 경우 파일명 뒤에 `(1)`, `(2)`와 같이 숫자가 자동으로 붙습니다.

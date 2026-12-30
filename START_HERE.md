# 내 컴퓨터에서 편집하고 GitHub에 올리기

이 폴더는 자체적으로 실행할 수 있는 Next.js 프로젝트입니다. 현재 비공개로 배포된 웹사이트와 별도로 관리됩니다. 로컬에서 바꾼 내용은 해당 사이트에 자동 반영되지 않습니다.

## 1. 실행 환경 준비

[Node.js 24 LTS](https://nodejs.org/en/download), [VS Code](https://code.visualstudio.com/), [Git](https://git-scm.com/downloads)을 설치합니다. Windows라면 설치 후 VS Code를 새로 열면 됩니다.

1. ZIP을 풀고 VS Code에서 **파일 → 폴더 열기**로 `package.json`이 들어 있는 `uri-frame` 폴더를 엽니다.
2. **터미널 → 새 터미널**에서 아래 두 줄을 실행합니다. PowerShell에서 npm 스크립트 실행이 차단되면 터미널의 프로필 메뉴에서 **Command Prompt**를 선택하거나 `npm.cmd`를 사용합니다.

```sh
npm ci
npm run setup
```

## 2. 내 GenRank 키 연결

1. 폴더 최상단에 새로 생긴 `.env.local` 파일을 엽니다. `GENRANK_API_KEY=` 뒤에 발급된 문자열만 넣고 저장합니다. `Bearer`는 자동으로 붙습니다. 키를 나중에 넣어도 예시로 작동합니다.
2. `npm run check:api`로 점검합니다. GenRank 공식 API에 한 번 요청합니다. 성공하면 측정 주와 연결된 모델 수가 표시됩니다.
3. `npm run dev`를 실행하고 터미널에 나온 주소를 엽니다. 보통 [localhost:3000](http://localhost:3000)입니다. 앱의 **데이터 보기**에 ‘API 연결됨’이 표시되는지 확인합니다.
4. 화면을 편집할 때는 `app/studio.tsx`에서 보이는 문구를 검색해 바꾸고 저장해 보세요. 개발 서버가 변경 내용을 반영합니다. 종료하려면 터미널에서 Ctrl+C를 누릅니다. 키를 바꿨다면 개발 서버를 재시작합니다.

**키를 보호하세요.** `.env.example`은 GitHub에 올라가는 빈 예시입니다. 실제 값은 `.env.local`에만 둡니다. 이름에 `NEXT_PUBLIC_`을 붙이지 않습니다. 키가 담긴 화면을 녹화하거나 프로젝트 전체를 다시 압축해 공유하지 마세요. 키가 공개됐다면 발급처에서 기존 키를 폐기하고 새 키로 교체합니다.

- 401 또는 403이면 키에 불필요한 공백이나 접두어가 없는지, 사용 권한이 있는지 확인합니다.
- 429이면 호출 한도를 확인합니다.
- API에서 응답했지만 현재 지원하는 기종이 없다면 `lib/cameras.ts`의 기종과 모델명을 확인합니다.

## 3. 내 GitHub에 첫 버전 올리기

1. VS Code 왼쪽 **소스 제어**에서 **Initialize Repository**를 선택합니다. 명령 팔레트의 **Git: Initialize Repository**를 사용해도 됩니다.
2. 터미널에서 `git check-ignore -v .env.local`을 실행합니다. `.gitignore`의 제외 규칙이 나오고 소스 제어의 변경 목록에 `.env.local`이 없어야 합니다. 만약 목록에 보이면 올리기 전에 제외 설정을 확인하세요.
3. **Changes** 옆의 **+**로 프로젝트 파일을 스테이징합니다. `.env.example`에는 실제 값이 비어 있어야 합니다. 메시지에 ‘우리 다 나와 첫 버전’을 적고 **Commit**을 누릅니다.
4. Ctrl+Shift+P 또는 macOS의 Cmd+Shift+P를 누르고 **Publish to GitHub**를 실행합니다. GitHub에 로그인하고 개인 계정을 선택합니다. 저장소 이름은 `uri-frame`을 추천합니다. 공개 범위는 개발 중이면 **Private**, 출품용 공개 준비가 끝났다면 **Public**을 선택합니다.
5. GitHub 저장소에서 `README.md`, `app`, `public`, `package.json`과 첫 커밋을 확인합니다. 이후 변경은 **Commit → Push**로 반영합니다.

처음 커밋할 때 작성자 정보가 필요하면 [GitHub의 이름 설정](https://docs.github.com/en/get-started/git-basics/setting-your-username-in-git) 및 [이메일 설정](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) 안내를 참고하세요. 공개 이메일을 원치 않으면 GitHub 설정의 비공개 커밋 이메일을 사용할 수 있습니다.

## 4. GitHub에서 변경할 때 사이트도 갱신하기

아래는 Vercel을 사용하는 예입니다. 서버에서 API 키를 읽기 때문에 Next.js 서버 실행을 지원하는 배포 환경이 필요합니다.

1. [Vercel에서 새 프로젝트 가져오기](https://vercel.com/new)를 열고 본인 GitHub의 `uri-frame` 저장소를 선택합니다.
2. 프레임워크는 **Next.js**, 프로젝트 루트는 `package.json`이 있는 위치로 둡니다.
3. **Environment Variables**에 이름 `GENRANK_API_KEY`와 본인의 키 값을 별도로 입력합니다. Production을 선택합니다. 이미 배포한 뒤 수정했다면 다시 배포합니다.
4. 배포한 주소에서 앱을 열고 **데이터 보기**로 연결 상태를 확인합니다. 개인 사진 대신 기본 예시를 사용해 공개 시연을 준비할 수 있습니다.
5. 이후 기본 브랜치에 코드를 푸시하면 연결된 Vercel 프로젝트가 새 배포를 시작합니다. 기존 비공개 사이트 주소는 그대로 남습니다.

[GenRank 공모전 안내](https://www.genrank.com/ko-kr/contest)를 보고 출품 전에는 공개 서비스 주소, 공개 GitHub 저장소의 특정 커밋 링크, 공개 시연 영상, 작품 이름과 설명을 확인하세요. 시크릿 창에서 각 링크가 로그인 없이 열리는지도 확인해 보세요.

[VS Code 소스 제어 가이드](https://code.visualstudio.com/docs/sourcecontrol/quickstart) · [Next.js 환경 변수](https://nextjs.org/docs/app/guides/environment-variables) · [Vercel 환경 변수](https://vercel.com/docs/environment-variables)

# Meeting Notes Provider

회의 녹음 파일을 자동으로 전사하고 AI로 요약해주는 웹 애플리케이션

## 목차

- [프로젝트 개요](#프로젝트-개요)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [프로젝트 파일 구조 및 역할](#프로젝트-파일-구조-및-역할)
- [로컬 PC에서 실행하기](#로컬-pc에서-실행하기)
- [Vercel에 배포하기](#vercel에-배포하기)
- [사용 방법](#사용-방법)
- [문제 해결](#문제-해결)

---

## 프로젝트 개요

Meeting Notes Provider는 회의 녹음 파일을 업로드하면 자동으로 음성을 텍스트로 변환(STT)하고, AI를 사용하여 회의 내용을 요약해주는 서비스입니다.

### 워크플로우

```
사용자 녹음 파일 업로드
    ↓
Supabase Storage에 저장
    ↓
OpenAI Whisper API로 음성 → 텍스트 전사
    ↓
전사 내용 저장 (Database + Text File)
    ↓
Claude/OpenAI API로 요약 생성
    ↓
요약 저장 및 사용자에게 표시
```

---

## 주요 기능

- **회의 녹음 파일 업로드**: MP3, WAV, M4A 등 다양한 오디오 포맷 지원
- **자동 음성 전사**: OpenAI Whisper API를 사용한 고품질 STT
- **AI 요약**: Claude 또는 OpenAI GPT를 사용한 지능형 회의록 요약
- **회의록 관리**: 전사 및 요약 내용 조회, 검색
- **실시간 상태 추적**: 전사 중, 요약 중 등 작업 상태 실시간 표시

---

## 기술 스택

| 분야 | 기술 |
|------|------|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript |
| **Backend** | Next.js API Routes (Serverless) |
| **Database** | Supabase (PostgreSQL) |
| **Storage** | Supabase Storage |
| **Speech-to-Text** | OpenAI Whisper API |
| **LLM (요약)** | Anthropic Claude API, OpenAI GPT API |
| **Deployment** | Vercel |
| **Styling** | CSS (Vanilla) |

---

## 프로젝트 파일 구조 및 역할

```
vercel-meetingnotes-provider/
│
├── 📁 src/                              # 소스 코드 디렉토리
│   ├── 📁 app/                          # Next.js App Router
│   │   ├── 📁 api/                      # API Routes (백엔드 로직)
│   │   │   ├── 📁 meetings/
│   │   │   │   ├── route.ts            # GET: 회의 목록 조회, POST: 회의 생성
│   │   │   │   └── 📁 [id]/
│   │   │   │       └── route.ts        # GET: 회의 상세, DELETE: 회의 삭제
│   │   │   ├── 📁 transcribe/
│   │   │   │   └── route.ts            # POST: 음성 전사 처리
│   │   │   └── 📁 summarize/
│   │   │       └── route.ts            # POST: 요약 생성
│   │   │
│   │   ├── 📁 meetings/                 # 회의록 페이지
│   │   │   ├── page.tsx                # 회의 목록 페이지
│   │   │   └── 📁 [id]/
│   │   │       └── page.tsx            # 회의 상세 페이지
│   │   │
│   │   ├── layout.tsx                   # 전역 레이아웃
│   │   ├── page.tsx                     # 홈페이지 (파일 업로드)
│   │   └── globals.css                  # 전역 스타일
│   │
│   ├── 📁 lib/                          # 라이브러리 및 유틸리티
│   │   ├── 📁 supabase/
│   │   │   ├── client.ts               # Supabase 클라이언트 (브라우저용)
│   │   │   └── server.ts               # Supabase Admin (서버용)
│   │   ├── types.ts                    # TypeScript 타입 정의
│   │   └── utils.ts                    # 유틸리티 함수 (날짜 포맷, 파일 검증 등)
│   │
│   └── 📁 services/                     # 비즈니스 로직 서비스
│       ├── storage.ts                  # 파일 저장/다운로드 로직
│       ├── transcription.ts            # 음성 전사 로직
│       └── summarization.ts            # AI 요약 로직
│
├── 📁 supabase/                         # Supabase 관련 파일
│   └── schema.sql                      # 데이터베이스 스키마 정의
│
├── 📁 api/                              # Python Serverless Functions (선택적)
│   └── transcribe_python.py           # Python 기반 전사 함수 (참고용)
│
├── 📄 package.json                      # Node.js 의존성 및 스크립트
├── 📄 tsconfig.json                     # TypeScript 설정
├── 📄 next.config.js                    # Next.js 설정
├── 📄 vercel.json                       # Vercel 배포 설정
├── 📄 requirements.txt                  # Python 의존성 (선택적)
├── 📄 .env.example                      # 환경 변수 예제
├── 📄 .gitignore                        # Git 무시 파일
├── 📄 .prettierrc                       # 코드 포맷팅 설정
│
├── 📄 README.md                         # 프로젝트 가이드 (이 파일)
├── 📄 ARCHITECTURE.md                   # 아키텍처 설계 문서
└── 📄 SETUP.md                          # 상세 설치 가이드
```

### 주요 파일 역할 설명

#### 🔹 Frontend (UI)

- **`src/app/page.tsx`**: 메인 홈페이지, 회의 녹음 파일 업로드 폼
- **`src/app/meetings/page.tsx`**: 회의록 목록 페이지
- **`src/app/meetings/[id]/page.tsx`**: 개별 회의 상세 페이지 (전사 및 요약 내용 표시)

#### 🔹 Backend (API)

- **`src/app/api/meetings/route.ts`**: 회의 CRUD API
  - `GET`: 회의 목록 조회
  - `POST`: 새 회의 생성 및 오디오 파일 업로드

- **`src/app/api/meetings/[id]/route.ts`**: 개별 회의 API
  - `GET`: 회의 상세 정보 (전사, 요약 포함)
  - `DELETE`: 회의 삭제

- **`src/app/api/transcribe/route.ts`**: 음성 전사 API
  - `POST`: 오디오 파일을 받아 OpenAI Whisper로 전사

- **`src/app/api/summarize/route.ts`**: 요약 생성 API
  - `POST`: 전사 내용을 Claude/OpenAI로 요약

#### 🔹 Services (비즈니스 로직)

- **`src/services/storage.ts`**: Supabase Storage 관리
  - 파일 업로드, 다운로드, 삭제

- **`src/services/transcription.ts`**: 음성 전사 로직
  - OpenAI Whisper API 호출

- **`src/services/summarization.ts`**: AI 요약 로직
  - Claude 또는 OpenAI API 호출

#### 🔹 Library & Utils

- **`src/lib/supabase/client.ts`**: 클라이언트 사이드 Supabase 클라이언트
- **`src/lib/supabase/server.ts`**: 서버 사이드 Supabase Admin 클라이언트
- **`src/lib/types.ts`**: TypeScript 타입 정의 (Meeting, Transcript, Summary 등)
- **`src/lib/utils.ts`**: 유틸리티 함수 (날짜 포맷팅, 파일 검증, 에러 처리 등)

#### 🔹 Database

- **`supabase/schema.sql`**: PostgreSQL 데이터베이스 스키마
  - `meetings`: 회의 정보
  - `transcripts`: 전사 내용
  - `summaries`: 요약 내용

---

## 로컬 PC에서 실행하기

### 1. 사전 요구사항

다음 프로그램들이 설치되어 있어야 합니다:

- **Node.js** 18.x 이상 ([다운로드](https://nodejs.org/))
- **Git** ([다운로드](https://git-scm.com/))
- **텍스트 에디터** (VS Code 권장)

### 2. 프로젝트 클론

```bash
# 저장소 클론
git clone https://github.com/your-username/vercel-meetingnotes-provider.git

# 프로젝트 디렉토리로 이동
cd vercel-meetingnotes-provider
```

### 3. 의존성 설치

```bash
# Node.js 패키지 설치
npm install
```

### 4. Supabase 프로젝트 설정

#### 4.1 Supabase 계정 생성 및 프로젝트 생성

1. [Supabase](https://supabase.com)에 접속하여 가입
2. "New Project" 클릭
3. 프로젝트 이름, 비밀번호, 리전 설정 (Seoul 권장)
4. 프로젝트 생성 완료 대기 (약 2분 소요)

#### 4.2 데이터베이스 스키마 생성

1. Supabase 대시보드 → **SQL Editor** 클릭
2. 프로젝트의 `supabase/schema.sql` 파일 열기
3. 파일 내용 전체 복사
4. SQL Editor에 붙여넣기
5. **Run** 버튼 클릭하여 실행

#### 4.3 Storage 버킷 생성

1. Supabase 대시보드 → **Storage** 클릭
2. "Create a new bucket" 클릭
3. 다음 3개의 버킷을 생성:

   | Bucket Name | Public | 용도 |
   |-------------|--------|------|
   | `audio-files` | ❌ No | 오디오 파일 저장 |
   | `transcripts` | ❌ No | 전사 텍스트 파일 저장 |
   | `summaries` | ❌ No | 요약 텍스트 파일 저장 |

#### 4.4 Supabase API 키 확인

1. Supabase 대시보드 → **Settings** → **API**
2. 다음 값들을 복사해 둡니다:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** 키 → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** 키 → `SUPABASE_SERVICE_ROLE_KEY`

### 5. OpenAI API 키 생성

1. [OpenAI Platform](https://platform.openai.com/api-keys)에 로그인
2. "Create new secret key" 클릭
3. 키 이름 입력 후 생성
4. 생성된 키 복사 (한 번만 표시됨!)

### 6. Anthropic API 키 생성 (선택적, Claude 사용 시)

1. [Anthropic Console](https://console.anthropic.com/)에 로그인
2. API Keys → "Create Key" 클릭
3. 키 이름 입력 후 생성
4. 생성된 키 복사

### 7. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 입력:

```bash
# .env.local 파일 생성
cp .env.example .env.local
```

`.env.local` 파일을 열고 다음 값들을 입력:

```env
# Supabase (4.4에서 복사한 값)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# OpenAI (5에서 복사한 값)
OPENAI_API_KEY=sk-...

# Anthropic - Claude (6에서 복사한 값, 선택적)
ANTHROPIC_API_KEY=sk-ant-...

# Environment
NODE_ENV=development
```

⚠️ **주의**: `.env.local` 파일은 절대 Git에 커밋하지 마세요! (`.gitignore`에 포함되어 있음)

### 8. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

성공하면 다음과 같은 화면이 표시됩니다:
- Meeting Notes Provider 홈페이지
- 회의 제목 입력란
- 오디오 파일 업로드 버튼

### 9. 테스트

1. 회의 제목 입력 (예: "테스트 회의")
2. 짧은 오디오 파일 선택 (MP3, WAV 등)
3. "업로드 및 전사 시작" 버튼 클릭
4. 전사 진행 상황 확인
5. 전사 완료 후 "AI 요약 생성" 버튼 클릭
6. 요약 결과 확인

---

## Vercel에 배포하기

Vercel을 사용하면 몇 분 안에 애플리케이션을 인터넷에 공개할 수 있습니다.

### 1. GitHub 저장소 생성 (선택적)

이미 GitHub에 코드가 있다면 이 단계를 건너뛰세요.

```bash
# GitHub에서 새 저장소 생성 후

git remote add origin https://github.com/your-username/vercel-meetingnotes-provider.git
git branch -M main
git push -u origin main
```

### 2. Vercel 계정 생성 및 연결

#### 2.1 Vercel 가입

1. [Vercel](https://vercel.com) 접속
2. "Sign Up" 클릭
3. GitHub 계정으로 로그인 (권장)

#### 2.2 프로젝트 Import

1. Vercel 대시보드에서 "Add New..." → "Project" 클릭
2. GitHub 저장소에서 `vercel-meetingnotes-provider` 선택
3. "Import" 클릭

### 3. 프로젝트 설정

#### 3.1 Framework 설정

Vercel이 자동으로 Next.js를 감지합니다. 다음 설정 확인:

- **Framework Preset**: Next.js
- **Root Directory**: `./` (기본값)
- **Build Command**: `npm run build` (기본값)
- **Output Directory**: `.next` (기본값)

#### 3.2 환경 변수 설정

"Environment Variables" 섹션에서 다음 변수들을 추가:

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGci...` | Production, Preview, Development |
| `OPENAI_API_KEY` | `sk-...` | Production, Preview, Development |
| `ANTHROPIC_API_KEY` | `sk-ant-...` | Production, Preview, Development |

각 변수 추가 방법:
1. "Add" 버튼 클릭
2. Name과 Value 입력
3. Environment에서 모두 체크 (Production, Preview, Development)
4. "Add" 클릭

### 4. 배포

"Deploy" 버튼 클릭!

배포 진행 상황:
- Installing dependencies... (의존성 설치)
- Building... (빌드)
- Deploying... (배포)

약 2-3분 후 배포 완료!

### 5. 배포 완료 확인

배포가 완료되면:

1. **도메인 확인**: `https://your-project.vercel.app`
2. "Visit" 버튼 클릭하여 사이트 접속
3. 회의 파일 업로드 테스트

### 6. 커스텀 도메인 설정 (선택적)

자신만의 도메인을 사용하려면:

1. Vercel 프로젝트 → **Settings** → **Domains**
2. 원하는 도메인 입력 (예: `meeting-notes.yourdomain.com`)
3. DNS 설정 지침에 따라 도메인 연결

### 7. 자동 배포 설정

GitHub에 푸시하면 자동으로 배포됩니다:

```bash
# 코드 수정 후
git add .
git commit -m "Update feature"
git push

# Vercel이 자동으로 감지하고 배포!
```

### 8. 배포 환경 확인

- **Production**: `https://your-project.vercel.app` (main 브랜치)
- **Preview**: 각 PR마다 별도 URL 생성
- **Development**: 로컬 환경

---

## 사용 방법

### 1. 회의 녹음 파일 업로드

1. 홈페이지 접속
2. 회의 제목 입력
3. 오디오 파일 선택 (MP3, WAV, M4A 등)
4. "업로드 및 전사 시작" 클릭

### 2. 전사 진행 확인

- 자동으로 회의 상세 페이지로 이동
- 상태: "전사 중" 표시
- 전사 완료 시 전사 내용 표시

### 3. AI 요약 생성

- 전사 완료 후 "AI 요약 생성" 버튼 클릭
- Claude 또는 OpenAI가 자동으로 요약 생성
- 요약 결과 확인

### 4. 회의록 목록 조회

- 홈페이지에서 "전체 회의록 보기" 클릭
- 또는 `/meetings` 경로로 직접 접속
- 모든 회의록 목록 확인

---

## 문제 해결

### ❌ "Supabase 환경 변수가 설정되지 않았습니다"

**원인**: 환경 변수가 없거나 잘못 설정됨

**해결**:
```bash
# .env.local 파일 확인
cat .env.local

# 환경 변수 이름 확인 (오타 주의!)
# 개발 서버 재시작
npm run dev
```

### ❌ "파일 업로드 실패"

**원인**: Supabase Storage 버킷이 없거나 권한 문제

**해결**:
1. Supabase 대시보드 → Storage
2. `audio-files`, `transcripts`, `summaries` 버킷 존재 확인
3. 없으면 생성

### ❌ "전사 실패: 파일 크기가 너무 큽니다"

**원인**: OpenAI Whisper API는 25MB 제한

**해결**:
- 오디오 파일을 25MB 이하로 압축
- 또는 파일을 여러 부분으로 나누어 업로드

### ❌ "요약 실패: API 키가 유효하지 않습니다"

**원인**: API 키 오류 또는 할당량 초과

**해결**:
1. API 키 재확인
2. OpenAI/Anthropic 대시보드에서 사용량 확인
3. 필요 시 크레딧 충전

### ❌ Vercel 배포 실패

**원인**: 환경 변수 누락 또는 빌드 오류

**해결**:
1. Vercel 대시보드 → Settings → Environment Variables 확인
2. Deployments → 실패한 배포 → Logs 확인
3. 에러 메시지에 따라 수정

---

## 추가 리소스

- **상세 아키텍처**: [ARCHITECTURE.md](./ARCHITECTURE.md)
- **설정 가이드**: [SETUP.md](./SETUP.md)
- **Next.js 문서**: https://nextjs.org/docs
- **Supabase 문서**: https://supabase.com/docs
- **OpenAI API**: https://platform.openai.com/docs
- **Vercel 문서**: https://vercel.com/docs

---

## 라이선스

MIT License

## 기여

이슈 및 PR 환영합니다!

---

**Happy Coding! 🚀**

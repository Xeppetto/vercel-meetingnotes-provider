# Meeting Notes Provider

회의록 녹음부터 AI 기반 요약까지 제공하는 자동화 시스템

## 주요 기능

- 회의 녹음 파일 업로드
- Speech-to-Text 자동 전사
- LLM 기반 회의록 요약
- 회의록 조회 및 관리

## 기술 스택

- **Frontend & Backend**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL + Storage)
- **Speech-to-Text**: OpenAI Whisper (Python)
- **LLM**: Claude API / OpenAI API
- **Deployment**: Vercel

## 프로젝트 구조

```
/
├── api/                    # Vercel Serverless Functions (Python)
│   ├── transcribe.py      # STT 처리
│   └── summarize.py       # LLM 요약
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── api/           # API Routes
│   │   ├── meetings/      # 회의록 페이지
│   │   └── page.tsx       # 홈페이지
│   ├── components/        # React 컴포넌트
│   ├── lib/               # 유틸리티 및 헬퍼
│   │   ├── supabase/     # Supabase 설정
│   │   ├── types.ts      # 타입 정의
│   │   └── utils.ts      # 유틸리티 함수
│   └── services/          # 비즈니스 로직
│       ├── transcription.ts
│       ├── summarization.ts
│       └── storage.ts
├── supabase/
│   ├── migrations/        # DB 마이그레이션
│   └── schema.sql        # 데이터베이스 스키마
├── .env.example
└── package.json
```

## 워크플로우

1. **녹음 업로드**: 사용자가 회의 녹음 파일 업로드
2. **파일 저장**: Supabase Storage에 오디오 파일 저장
3. **전사 처리**: Python Whisper API로 음성을 텍스트로 변환
4. **텍스트 저장**: 전사된 텍스트를 Supabase에 저장
5. **요약 생성**: Claude/OpenAI API로 요약 생성
6. **결과 저장**: 요약 내용을 데이터베이스에 저장
7. **조회**: 사용자가 회의록과 요약 조회

## 설치 및 실행

```bash
# 의존성 설치
npm install

# Python 의존성 설치
pip install -r requirements.txt

# 환경 변수 설정
cp .env.example .env.local

# 개발 서버 실행
npm run dev
```

## 환경 변수

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# OpenAI
OPENAI_API_KEY=

# Anthropic (Claude)
ANTHROPIC_API_KEY=
```

## 데이터베이스 스키마

### meetings 테이블
- id (uuid)
- title (text)
- created_at (timestamp)
- audio_file_path (text)
- transcript_file_path (text)
- summary_file_path (text)
- status (enum: uploaded, transcribing, transcribed, summarizing, completed, error)

### transcripts 테이블
- id (uuid)
- meeting_id (uuid, FK)
- content (text)
- created_at (timestamp)

### summaries 테이블
- id (uuid)
- meeting_id (uuid, FK)
- content (text)
- created_at (timestamp)

## 개발 가이드라인

- **코드 스타일**: ESLint + Prettier
- **타입 안정성**: TypeScript strict mode
- **에러 처리**: try-catch + 적절한 에러 메시지
- **로깅**: 각 단계별 로그 기록
- **테스트**: Jest + React Testing Library

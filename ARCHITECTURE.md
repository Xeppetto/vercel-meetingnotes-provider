# 아키텍처 설계 문서

## 시스템 개요

Meeting Notes Provider는 회의 녹음 파일을 자동으로 전사하고 AI를 활용하여 요약하는 웹 애플리케이션입니다.

## 기술 스택

### Frontend
- **Next.js 14** (App Router)
  - React 18
  - TypeScript
  - Server Components & Client Components

### Backend
- **Next.js API Routes** (TypeScript)
  - RESTful API 설계
  - Serverless Functions

### Database & Storage
- **Supabase**
  - PostgreSQL (관계형 데이터베이스)
  - Storage (파일 저장소)

### External APIs
- **OpenAI Whisper API** (Speech-to-Text)
- **Claude API** / **OpenAI GPT API** (요약)

### Deployment
- **Vercel**
  - Edge Functions
  - Serverless Functions
  - 자동 배포 및 스케일링

## 시스템 아키텍처

```
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │
       │ HTTPS
       │
┌──────▼──────────────────────────┐
│   Vercel (Edge Network)         │
│                                  │
│  ┌────────────────────────────┐ │
│  │  Next.js Application       │ │
│  │  - App Router              │ │
│  │  - API Routes              │ │
│  │  - Server Components       │ │
│  └────────────────────────────┘ │
└──────┬──────────────────────────┘
       │
       ├──────────────┐
       │              │
┌──────▼─────┐  ┌────▼──────────┐
│  Supabase  │  │ External APIs │
│            │  │               │
│ - Database │  │ - OpenAI      │
│ - Storage  │  │ - Anthropic   │
└────────────┘  └───────────────┘
```

## 데이터 플로우

### 1. 회의 업로드 플로우

```
User Upload
    ↓
[POST /api/meetings]
    ↓
Create Meeting Record (DB)
    ↓
Upload Audio File (Supabase Storage)
    ↓
Update Meeting Record with file path
    ↓
Return Meeting ID
```

### 2. 전사 플로우

```
[POST /api/transcribe]
    ↓
Fetch Meeting & Audio File
    ↓
Update Status: "transcribing"
    ↓
Download Audio from Storage
    ↓
Call OpenAI Whisper API
    ↓
Save Transcript to Storage
    ↓
Save Transcript to Database
    ↓
Update Status: "transcribed"
```

### 3. 요약 플로우

```
[POST /api/summarize]
    ↓
Fetch Meeting & Transcript
    ↓
Update Status: "summarizing"
    ↓
Call Claude/OpenAI API
    ↓
Save Summary to Storage
    ↓
Save Summary to Database
    ↓
Update Status: "completed"
```

## 디렉토리 구조

```
/
├── api/                    # Python Serverless Functions (선택적)
│   └── transcribe_python.py
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── api/           # API Routes
│   │   │   ├── meetings/
│   │   │   ├── transcribe/
│   │   │   └── summarize/
│   │   ├── meetings/      # 회의록 페이지
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/        # React 컴포넌트 (향후 확장)
│   ├── lib/               # 유틸리티 및 헬퍼
│   │   ├── supabase/
│   │   │   ├── client.ts  # 클라이언트 사이드
│   │   │   └── server.ts  # 서버 사이드
│   │   ├── types.ts       # TypeScript 타입 정의
│   │   └── utils.ts       # 유틸리티 함수
│   └── services/          # 비즈니스 로직
│       ├── storage.ts     # 파일 저장 로직
│       ├── transcription.ts # 전사 로직
│       └── summarization.ts # 요약 로직
├── supabase/
│   └── schema.sql         # 데이터베이스 스키마
├── .env.example
├── package.json
└── vercel.json
```

## 데이터베이스 스키마

### meetings 테이블
- `id` (UUID, PK)
- `title` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)
- `audio_file_path` (TEXT)
- `transcript_file_path` (TEXT)
- `summary_file_path` (TEXT)
- `status` (ENUM)
- `error_message` (TEXT, nullable)

### transcripts 테이블
- `id` (UUID, PK)
- `meeting_id` (UUID, FK → meetings.id)
- `content` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `language` (TEXT, nullable)
- `duration_seconds` (INTEGER, nullable)

### summaries 테이블
- `id` (UUID, PK)
- `meeting_id` (UUID, FK → meetings.id)
- `content` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `model_used` (TEXT, nullable)

## API 엔드포인트

### GET /api/meetings
회의 목록 조회

**Query Parameters:**
- `limit` (optional): 페이지당 항목 수
- `offset` (optional): 시작 인덱스

**Response:**
```json
{
  "success": true,
  "data": [...]
}
```

### POST /api/meetings
새 회의 생성 및 파일 업로드

**Body (FormData):**
- `title`: 회의 제목
- `audioFile`: 오디오 파일

**Response:**
```json
{
  "success": true,
  "data": { "id": "...", ... }
}
```

### GET /api/meetings/[id]
회의 상세 정보 조회

**Response:**
```json
{
  "success": true,
  "data": {
    "meeting": {...},
    "transcript": {...},
    "summary": {...}
  }
}
```

### POST /api/transcribe
오디오 전사

**Body:**
```json
{
  "meetingId": "uuid"
}
```

### POST /api/summarize
전사 내용 요약

**Body:**
```json
{
  "meetingId": "uuid",
  "model": "claude" | "openai"
}
```

## 에러 핸들링

모든 API는 다음과 같은 표준 에러 형식을 반환합니다:

```json
{
  "success": false,
  "error": {
    "message": "에러 메시지",
    "code": "ERROR_CODE" // optional
  }
}
```

## 보안 고려사항

1. **환경 변수 관리**
   - API 키는 절대 클라이언트에 노출되지 않음
   - Vercel 환경 변수로 안전하게 관리

2. **Row Level Security (RLS)**
   - Supabase RLS 정책으로 데이터 접근 제어
   - 현재는 프로토타입이므로 모든 접근 허용
   - 프로덕션에서는 인증 추가 필요

3. **파일 업로드 검증**
   - 파일 타입 검증
   - 파일 크기 제한 (Whisper API는 25MB 제한)

## 성능 최적화

1. **캐싱**
   - Vercel Edge Caching 활용
   - 정적 리소스 CDN 배포

2. **데이터베이스 인덱싱**
   - `created_at`, `status` 등 자주 조회되는 컬럼에 인덱스

3. **비동기 처리**
   - 전사 및 요약은 비동기로 처리
   - 상태 업데이트로 진행 상황 추적

## 향후 개선 사항

1. **사용자 인증**
   - Supabase Auth 통합
   - 사용자별 회의록 관리

2. **실시간 업데이트**
   - Supabase Realtime으로 상태 변경 실시간 반영

3. **배치 처리**
   - 긴 오디오 파일 청크 분할 처리

4. **검색 기능**
   - 전문 검색 (Full-text Search)
   - 키워드 기반 필터링

5. **알림 시스템**
   - 전사/요약 완료 시 이메일 알림

6. **다국어 지원**
   - 여러 언어의 회의록 처리

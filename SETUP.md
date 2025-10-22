# 설치 및 설정 가이드

## 사전 요구사항

- Node.js 18.x 이상
- Python 3.9 이상 (선택적)
- npm 또는 yarn
- Supabase 계정
- OpenAI API 키
- Anthropic API 키 (Claude 사용 시)

## 1. 프로젝트 클론 및 의존성 설치

```bash
# 저장소 클론
git clone <repository-url>
cd vercel-meetingnotes-provider

# Node.js 의존성 설치
npm install

# Python 의존성 설치 (선택적)
pip install -r requirements.txt
```

## 2. Supabase 설정

### 2.1 Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 로그인
2. 새 프로젝트 생성
3. 프로젝트 설정에서 API 키 확인

### 2.2 데이터베이스 스키마 생성

1. Supabase 대시보드 → SQL Editor
2. `supabase/schema.sql` 파일 내용 복사
3. SQL 에디터에 붙여넣고 실행

### 2.3 Storage 버킷 생성

1. Supabase 대시보드 → Storage
2. 다음 3개의 버킷 생성:
   - `audio-files` (Private)
   - `transcripts` (Private)
   - `summaries` (Private)

## 3. 환경 변수 설정

```bash
# .env.example을 .env.local로 복사
cp .env.example .env.local
```

`.env.local` 파일을 열고 다음 값들을 설정:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI (필수)
OPENAI_API_KEY=sk-...

# Anthropic (선택적, Claude 사용 시)
ANTHROPIC_API_KEY=sk-ant-...
```

### 환경 변수 획득 방법

**Supabase:**
- Supabase 대시보드 → Settings → API
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` 키 → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` 키 → `SUPABASE_SERVICE_ROLE_KEY`

**OpenAI:**
- [OpenAI Platform](https://platform.openai.com/api-keys)에서 API 키 생성

**Anthropic (Claude):**
- [Anthropic Console](https://console.anthropic.com/)에서 API 키 생성

## 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 5. Vercel 배포

### 5.1 Vercel 프로젝트 생성

```bash
# Vercel CLI 설치
npm i -g vercel

# 프로젝트 배포
vercel
```

### 5.2 환경 변수 설정

Vercel 대시보드에서:

1. 프로젝트 선택
2. Settings → Environment Variables
3. 다음 변수들을 추가:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
ANTHROPIC_API_KEY
```

### 5.3 배포

```bash
# 프로덕션 배포
vercel --prod
```

## 6. 테스트

### 6.1 API 테스트

```bash
# 회의 목록 조회
curl http://localhost:3000/api/meetings

# 회의 생성 (FormData)
curl -X POST http://localhost:3000/api/meetings \
  -F "title=Test Meeting" \
  -F "audioFile=@/path/to/audio.mp3"
```

### 6.2 수동 테스트

1. http://localhost:3000 접속
2. 회의 제목 입력
3. 오디오 파일 선택 (샘플 파일 사용)
4. 업로드 및 전사 시작
5. 전사 완료 후 요약 생성

## 7. 트러블슈팅

### 문제: "Supabase 환경 변수가 설정되지 않았습니다"

**해결:**
- `.env.local` 파일이 프로젝트 루트에 있는지 확인
- 환경 변수 이름이 정확한지 확인
- 개발 서버 재시작

### 문제: "파일 업로드 실패"

**해결:**
- Supabase Storage 버킷이 생성되었는지 확인
- 버킷 이름이 정확한지 확인 (`audio-files`, `transcripts`, `summaries`)
- Storage 정책 확인

### 문제: "전사 실패"

**해결:**
- OpenAI API 키가 유효한지 확인
- 오디오 파일이 25MB 이하인지 확인
- 오디오 파일 형식이 지원되는지 확인

### 문제: "요약 실패"

**해결:**
- Claude 또는 OpenAI API 키가 설정되었는지 확인
- API 할당량이 남아있는지 확인
- 전사 내용이 너무 짧지 않은지 확인 (최소 100자)

## 8. 프로덕션 체크리스트

배포 전 확인사항:

- [ ] 모든 환경 변수가 Vercel에 설정되어 있는가?
- [ ] Supabase 데이터베이스 스키마가 생성되어 있는가?
- [ ] Storage 버킷이 생성되어 있는가?
- [ ] API 키들이 유효한가?
- [ ] RLS 정책이 적절히 설정되어 있는가? (보안)
- [ ] 에러 로깅이 설정되어 있는가?
- [ ] 파일 크기 제한이 설정되어 있는가?

## 9. 모니터링

### Vercel 로그 확인

```bash
vercel logs
```

### Supabase 모니터링

- Supabase 대시보드 → Reports
- 데이터베이스 사용량
- Storage 사용량
- API 호출 횟수

## 10. 백업

### 데이터베이스 백업

```sql
-- Supabase SQL Editor에서 실행
-- meetings 백업
COPY (SELECT * FROM meetings) TO '/tmp/meetings_backup.csv' CSV HEADER;

-- transcripts 백업
COPY (SELECT * FROM transcripts) TO '/tmp/transcripts_backup.csv' CSV HEADER;

-- summaries 백업
COPY (SELECT * FROM summaries) TO '/tmp/summaries_backup.csv' CSV HEADER;
```

### Storage 백업

Supabase 대시보드 → Storage에서 수동으로 다운로드하거나
Supabase CLI를 사용하여 백업

## 추가 리소스

- [Next.js 문서](https://nextjs.org/docs)
- [Supabase 문서](https://supabase.com/docs)
- [OpenAI API 문서](https://platform.openai.com/docs)
- [Anthropic API 문서](https://docs.anthropic.com)
- [Vercel 문서](https://vercel.com/docs)

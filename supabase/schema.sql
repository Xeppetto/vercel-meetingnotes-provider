-- 회의록 데이터베이스 스키마

-- 회의 상태 열거형
CREATE TYPE meeting_status AS ENUM (
  'uploaded',
  'transcribing',
  'transcribed',
  'summarizing',
  'completed',
  'error'
);

-- 회의 테이블
CREATE TABLE IF NOT EXISTS meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  audio_file_path TEXT,
  transcript_file_path TEXT,
  summary_file_path TEXT,
  status meeting_status NOT NULL DEFAULT 'uploaded',
  error_message TEXT,

  -- 인덱스
  CONSTRAINT meetings_title_check CHECK (char_length(title) > 0)
);

-- 전사 내용 테이블
CREATE TABLE IF NOT EXISTS transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  language TEXT,
  duration_seconds INTEGER,

  -- 인덱스
  CONSTRAINT transcripts_content_check CHECK (char_length(content) > 0)
);

-- 요약 내용 테이블
CREATE TABLE IF NOT EXISTS summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  model_used TEXT,

  -- 인덱스
  CONSTRAINT summaries_content_check CHECK (char_length(content) > 0)
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_meetings_created_at ON meetings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON meetings(status);
CREATE INDEX IF NOT EXISTS idx_transcripts_meeting_id ON transcripts(meeting_id);
CREATE INDEX IF NOT EXISTS idx_summaries_meeting_id ON summaries(meeting_id);

-- updated_at 자동 업데이트 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- updated_at 트리거
DROP TRIGGER IF EXISTS update_meetings_updated_at ON meetings;
CREATE TRIGGER update_meetings_updated_at
  BEFORE UPDATE ON meetings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Storage 버킷 생성을 위한 SQL (Supabase 대시보드에서 실행)
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('audio-files', 'audio-files', false);

-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('transcripts', 'transcripts', false);

-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('summaries', 'summaries', false);

-- Row Level Security (RLS) 정책
-- 기본적으로 모든 사용자가 읽기/쓰기 가능 (나중에 인증 추가 시 수정)

ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE summaries ENABLE ROW LEVEL SECURITY;

-- 임시로 모든 작업 허용 (프로토타입용, 나중에 수정 필요)
CREATE POLICY "Allow all operations on meetings" ON meetings
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on transcripts" ON transcripts
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on summaries" ON summaries
  FOR ALL USING (true) WITH CHECK (true);

-- 코멘트 추가
COMMENT ON TABLE meetings IS '회의 정보를 저장하는 테이블';
COMMENT ON TABLE transcripts IS '회의 전사 내용을 저장하는 테이블';
COMMENT ON TABLE summaries IS '회의 요약 내용을 저장하는 테이블';

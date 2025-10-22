/**
 * 데이터베이스 및 애플리케이션 전반에서 사용되는 타입 정의
 */

/**
 * 회의 처리 상태
 */
export enum MeetingStatus {
  UPLOADED = 'uploaded',
  TRANSCRIBING = 'transcribing',
  TRANSCRIBED = 'transcribed',
  SUMMARIZING = 'summarizing',
  COMPLETED = 'completed',
  ERROR = 'error',
}

/**
 * 회의 정보 타입
 */
export interface Meeting {
  id: string;
  title: string;
  created_at: string;
  updated_at?: string;
  audio_file_path: string | null;
  transcript_file_path: string | null;
  summary_file_path: string | null;
  status: MeetingStatus;
  error_message?: string | null;
}

/**
 * 회의 생성 요청 타입
 */
export interface CreateMeetingRequest {
  title: string;
  audioFile: File;
}

/**
 * 전사 내용 타입
 */
export interface Transcript {
  id: string;
  meeting_id: string;
  content: string;
  created_at: string;
  language?: string;
  duration_seconds?: number;
}

/**
 * 요약 내용 타입
 */
export interface Summary {
  id: string;
  meeting_id: string;
  content: string;
  created_at: string;
  model_used?: string;
}

/**
 * API 응답 타입
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

/**
 * 파일 업로드 응답
 */
export interface FileUploadResponse {
  path: string;
  url: string;
}

/**
 * 전사 요청 타입
 */
export interface TranscriptionRequest {
  meetingId: string;
  audioFilePath: string;
}

/**
 * 전사 응답 타입
 */
export interface TranscriptionResponse {
  transcriptId: string;
  content: string;
  language: string;
  duration: number;
}

/**
 * 요약 요청 타입
 */
export interface SummarizationRequest {
  meetingId: string;
  transcriptContent: string;
  model?: 'claude' | 'openai';
}

/**
 * 요약 응답 타입
 */
export interface SummarizationResponse {
  summaryId: string;
  content: string;
  modelUsed: string;
}

/**
 * 데이터베이스 테이블 타입
 */
export interface Database {
  public: {
    Tables: {
      meetings: {
        Row: Meeting;
        Insert: Omit<Meeting, 'id' | 'created_at'>;
        Update: Partial<Omit<Meeting, 'id' | 'created_at'>>;
      };
      transcripts: {
        Row: Transcript;
        Insert: Omit<Transcript, 'id' | 'created_at'>;
        Update: Partial<Omit<Transcript, 'id' | 'created_at'>>;
      };
      summaries: {
        Row: Summary;
        Insert: Omit<Summary, 'id' | 'created_at'>;
        Update: Partial<Omit<Summary, 'id' | 'created_at'>>;
      };
    };
  };
}

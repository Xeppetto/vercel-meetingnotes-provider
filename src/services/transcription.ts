/**
 * Speech-to-Text 전사 서비스
 * OpenAI Whisper API를 사용하여 오디오를 텍스트로 변환
 */

import OpenAI from 'openai';
import type { TranscriptionResponse } from '@/lib/types';
import { validateEnvVars } from '@/lib/utils';

// 환경 변수 검증
validateEnvVars(['OPENAI_API_KEY']);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * 오디오 파일을 텍스트로 전사
 * @param audioFile 오디오 파일 (File 또는 Blob)
 * @param meetingId 회의 ID
 * @returns 전사 결과
 */
export async function transcribeAudio(
  audioFile: File | Blob,
  meetingId: string
): Promise<{ content: string; language: string }> {
  try {
    console.log(`[Transcription] Starting transcription for meeting: ${meetingId}`);

    // Whisper API는 25MB 제한이 있음
    const maxSize = 25 * 1024 * 1024; // 25MB
    if (audioFile.size > maxSize) {
      throw new Error(
        '오디오 파일 크기가 너무 큽니다. 25MB 이하의 파일만 지원합니다.'
      );
    }

    // OpenAI Whisper API 호출
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile as File,
      model: 'whisper-1',
      language: 'ko', // 한국어로 설정 (필요시 'auto'로 변경 가능)
      response_format: 'verbose_json',
    });

    console.log(`[Transcription] Completed for meeting: ${meetingId}`);
    console.log(`[Transcription] Detected language: ${transcription.language}`);

    return {
      content: transcription.text,
      language: transcription.language || 'ko',
    };
  } catch (error) {
    console.error('[Transcription] Error:', error);

    if (error instanceof Error) {
      throw new Error(`음성 전사 실패: ${error.message}`);
    }

    throw new Error('음성 전사 중 알 수 없는 오류가 발생했습니다.');
  }
}

/**
 * 오디오 URL에서 파일을 가져와 전사
 * @param audioUrl 오디오 파일 URL
 * @param meetingId 회의 ID
 */
export async function transcribeAudioFromUrl(
  audioUrl: string,
  meetingId: string
): Promise<{ content: string; language: string }> {
  try {
    console.log(`[Transcription] Fetching audio from URL: ${audioUrl}`);

    // URL에서 파일 다운로드
    const response = await fetch(audioUrl);
    if (!response.ok) {
      throw new Error(`파일 다운로드 실패: ${response.statusText}`);
    }

    const blob = await response.blob();

    // 전사 수행
    return await transcribeAudio(blob, meetingId);
  } catch (error) {
    console.error('[Transcription] Error fetching from URL:', error);
    throw error;
  }
}

/**
 * 긴 오디오 파일을 청크로 나누어 전사 (추후 구현)
 * 현재는 Whisper API의 25MB 제한으로 인해 큰 파일은 처리할 수 없음
 * 향후 pydub 등을 사용하여 파일을 분할 후 처리하는 로직 추가 필요
 */
export async function transcribeLongAudio(
  audioFile: File,
  meetingId: string
): Promise<{ content: string; language: string }> {
  // TODO: 파일 분할 및 청크별 전사 로직 구현
  // 현재는 단순히 전체 파일을 전사
  return transcribeAudio(audioFile, meetingId);
}

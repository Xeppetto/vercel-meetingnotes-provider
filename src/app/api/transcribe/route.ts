/**
 * 전사 API
 * POST: 오디오 파일을 전사하여 텍스트로 변환
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { transcribeAudio } from '@/services/transcription';
import { downloadFile, saveTranscriptFile } from '@/services/storage';
import { MeetingStatus } from '@/lib/types';
import type { ApiResponse, TranscriptionResponse } from '@/lib/types';

/**
 * POST /api/transcribe
 * 회의 오디오를 전사
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { meetingId } = body;

    if (!meetingId) {
      return NextResponse.json(
        {
          success: false,
          error: { message: '회의 ID는 필수입니다.' },
        } as ApiResponse,
        { status: 400 }
      );
    }

    // 1. 회의 정보 조회
    const { data: meeting, error: meetingError } = await supabaseAdmin
      .from('meetings')
      .select('*')
      .eq('id', meetingId)
      .single();

    if (meetingError || !meeting) {
      throw new Error('회의를 찾을 수 없습니다.');
    }

    if (!meeting.audio_file_path) {
      throw new Error('오디오 파일이 없습니다.');
    }

    // 2. 상태 업데이트: transcribing
    await supabaseAdmin
      .from('meetings')
      .update({ status: MeetingStatus.TRANSCRIBING })
      .eq('id', meetingId);

    console.log(`[API] Starting transcription for meeting: ${meetingId}`);

    // 3. 오디오 파일 다운로드
    const audioBlob = await downloadFile('audio-files', meeting.audio_file_path);

    // 4. 전사 수행
    const { content, language } = await transcribeAudio(audioBlob, meetingId);

    // 5. 전사 내용을 파일로 저장
    const { path: transcriptPath } = await saveTranscriptFile(content, meetingId);

    // 6. 전사 내용을 데이터베이스에 저장
    const { data: transcript, error: transcriptError } = await supabaseAdmin
      .from('transcripts')
      .insert({
        meeting_id: meetingId,
        content,
        language,
      })
      .select()
      .single();

    if (transcriptError) {
      throw transcriptError;
    }

    // 7. 회의 상태 업데이트: transcribed
    await supabaseAdmin
      .from('meetings')
      .update({
        status: MeetingStatus.TRANSCRIBED,
        transcript_file_path: transcriptPath,
      })
      .eq('id', meetingId);

    console.log(`[API] Transcription completed for meeting: ${meetingId}`);

    const response: ApiResponse<TranscriptionResponse> = {
      success: true,
      data: {
        transcriptId: transcript.id,
        content: transcript.content,
        language: transcript.language || 'ko',
        duration: transcript.duration_seconds || 0,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[API] POST /api/transcribe error:', error);

    // 에러 상태 업데이트
    if (request.body) {
      const body = await request.json();
      if (body.meetingId) {
        await supabaseAdmin
          .from('meetings')
          .update({
            status: MeetingStatus.ERROR,
            error_message: error instanceof Error ? error.message : '전사 실패',
          })
          .eq('id', body.meetingId);
      }
    }

    const response: ApiResponse = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '전사 실패',
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * 요약 API
 * POST: 전사된 텍스트를 LLM으로 요약
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { summarizeTranscript } from '@/services/summarization';
import { saveSummaryFile } from '@/services/storage';
import { MeetingStatus } from '@/lib/types';
import type { ApiResponse, SummarizationResponse } from '@/lib/types';

/**
 * POST /api/summarize
 * 회의 전사 내용을 요약
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { meetingId, model = 'claude' } = body;

    if (!meetingId) {
      return NextResponse.json(
        {
          success: false,
          error: { message: '회의 ID는 필수입니다.' },
        } as ApiResponse,
        { status: 400 }
      );
    }

    if (model !== 'claude' && model !== 'openai') {
      return NextResponse.json(
        {
          success: false,
          error: { message: '모델은 claude 또는 openai만 가능합니다.' },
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

    // 2. 전사 내용 조회
    const { data: transcript, error: transcriptError } = await supabaseAdmin
      .from('transcripts')
      .select('*')
      .eq('meeting_id', meetingId)
      .single();

    if (transcriptError || !transcript) {
      throw new Error('전사 내용을 찾을 수 없습니다. 먼저 전사를 수행해주세요.');
    }

    // 3. 상태 업데이트: summarizing
    await supabaseAdmin
      .from('meetings')
      .update({ status: MeetingStatus.SUMMARIZING })
      .eq('id', meetingId);

    console.log(`[API] Starting summarization for meeting: ${meetingId}`);

    // 4. 요약 수행
    const { content: summaryContent, modelUsed } = await summarizeTranscript(
      transcript.content,
      model
    );

    // 5. 요약 내용을 파일로 저장
    const { path: summaryPath } = await saveSummaryFile(summaryContent, meetingId);

    // 6. 요약 내용을 데이터베이스에 저장
    const { data: summary, error: summaryError } = await supabaseAdmin
      .from('summaries')
      .insert({
        meeting_id: meetingId,
        content: summaryContent,
        model_used: modelUsed,
      })
      .select()
      .single();

    if (summaryError) {
      throw summaryError;
    }

    // 7. 회의 상태 업데이트: completed
    await supabaseAdmin
      .from('meetings')
      .update({
        status: MeetingStatus.COMPLETED,
        summary_file_path: summaryPath,
      })
      .eq('id', meetingId);

    console.log(`[API] Summarization completed for meeting: ${meetingId}`);

    const response: ApiResponse<SummarizationResponse> = {
      success: true,
      data: {
        summaryId: summary.id,
        content: summary.content,
        modelUsed: summary.model_used || modelUsed,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[API] POST /api/summarize error:', error);

    // 에러 상태 업데이트
    if (request.body) {
      const body = await request.json();
      if (body.meetingId) {
        await supabaseAdmin
          .from('meetings')
          .update({
            status: MeetingStatus.ERROR,
            error_message: error instanceof Error ? error.message : '요약 실패',
          })
          .eq('id', body.meetingId);
      }
    }

    const response: ApiResponse = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '요약 실패',
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}

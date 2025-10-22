/**
 * 개별 회의 API
 * GET: 회의 상세 정보 조회
 * DELETE: 회의 삭제
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import type { ApiResponse, Meeting } from '@/lib/types';

/**
 * GET /api/meetings/[id]
 * 회의 상세 정보 조회
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // 회의 정보 조회
    const { data: meeting, error: meetingError } = await supabaseAdmin
      .from('meetings')
      .select('*')
      .eq('id', id)
      .single();

    if (meetingError) {
      throw meetingError;
    }

    // 전사 내용 조회
    const { data: transcript } = await supabaseAdmin
      .from('transcripts')
      .select('*')
      .eq('meeting_id', id)
      .single();

    // 요약 내용 조회
    const { data: summary } = await supabaseAdmin
      .from('summaries')
      .select('*')
      .eq('meeting_id', id)
      .single();

    const response: ApiResponse<{
      meeting: Meeting;
      transcript?: typeof transcript;
      summary?: typeof summary;
    }> = {
      success: true,
      data: {
        meeting,
        transcript: transcript || undefined,
        summary: summary || undefined,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error(`[API] GET /api/meetings/${params.id} error:`, error);

    const response: ApiResponse = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '회의 조회 실패',
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * DELETE /api/meetings/[id]
 * 회의 삭제 (관련된 전사, 요약도 CASCADE로 삭제됨)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const { error } = await supabaseAdmin.from('meetings').delete().eq('id', id);

    if (error) {
      throw error;
    }

    const response: ApiResponse = {
      success: true,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error(`[API] DELETE /api/meetings/${params.id} error:`, error);

    const response: ApiResponse = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '회의 삭제 실패',
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}

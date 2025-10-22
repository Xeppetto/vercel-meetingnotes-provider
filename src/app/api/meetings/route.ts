/**
 * 회의 관리 API
 * GET: 회의 목록 조회
 * POST: 새 회의 생성 및 오디오 업로드
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { uploadAudioFile } from '@/services/storage';
import { MeetingStatus } from '@/lib/types';
import type { ApiResponse, Meeting } from '@/lib/types';

/**
 * GET /api/meetings
 * 회의 목록 조회
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    const { data, error } = await supabaseAdmin
      .from('meetings')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw error;
    }

    const response: ApiResponse<Meeting[]> = {
      success: true,
      data,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[API] GET /api/meetings error:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '회의 목록 조회 실패',
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * POST /api/meetings
 * 새 회의 생성 및 오디오 파일 업로드
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const title = formData.get('title') as string;
    const audioFile = formData.get('audioFile') as File;

    if (!title || !audioFile) {
      return NextResponse.json(
        {
          success: false,
          error: { message: '제목과 오디오 파일은 필수입니다.' },
        } as ApiResponse,
        { status: 400 }
      );
    }

    // 1. 회의 레코드 생성
    const { data: meeting, error: meetingError } = await supabaseAdmin
      .from('meetings')
      .insert({
        title,
        status: MeetingStatus.UPLOADED,
      })
      .select()
      .single();

    if (meetingError || !meeting) {
      throw meetingError || new Error('회의 생성 실패');
    }

    console.log(`[API] Created meeting: ${meeting.id}`);

    // 2. 오디오 파일 업로드
    const { path: audioPath } = await uploadAudioFile(audioFile, meeting.id);

    // 3. 회의 레코드 업데이트 (오디오 파일 경로)
    const { error: updateError } = await supabaseAdmin
      .from('meetings')
      .update({
        audio_file_path: audioPath,
      })
      .eq('id', meeting.id);

    if (updateError) {
      throw updateError;
    }

    const response: ApiResponse<Meeting> = {
      success: true,
      data: {
        ...meeting,
        audio_file_path: audioPath,
      },
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('[API] POST /api/meetings error:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : '회의 생성 실패',
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}

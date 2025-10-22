/**
 * 파일 저장 서비스
 * Supabase Storage를 사용하여 파일을 관리
 */

import { supabaseAdmin } from '@/lib/supabase/server';
import type { FileUploadResponse } from '@/lib/types';

/**
 * 오디오 파일을 Supabase Storage에 업로드
 */
export async function uploadAudioFile(
  file: File,
  meetingId: string
): Promise<FileUploadResponse> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${meetingId}.${fileExt}`;
    const filePath = `audio/${fileName}`;

    // ArrayBuffer로 변환
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Supabase Storage에 업로드
    const { data, error } = await supabaseAdmin.storage
      .from('audio-files')
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Storage upload error:', error);
      throw new Error(`파일 업로드 실패: ${error.message}`);
    }

    // 공개 URL 생성
    const { data: urlData } = supabaseAdmin.storage
      .from('audio-files')
      .getPublicUrl(filePath);

    return {
      path: data.path,
      url: urlData.publicUrl,
    };
  } catch (error) {
    console.error('Upload audio file error:', error);
    throw error;
  }
}

/**
 * 전사 텍스트를 파일로 저장
 */
export async function saveTranscriptFile(
  content: string,
  meetingId: string
): Promise<FileUploadResponse> {
  try {
    const fileName = `${meetingId}.txt`;
    const filePath = `transcripts/${fileName}`;

    const { data, error } = await supabaseAdmin.storage
      .from('transcripts')
      .upload(filePath, content, {
        contentType: 'text/plain',
        upsert: true,
      });

    if (error) {
      throw new Error(`전사 파일 저장 실패: ${error.message}`);
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('transcripts')
      .getPublicUrl(filePath);

    return {
      path: data.path,
      url: urlData.publicUrl,
    };
  } catch (error) {
    console.error('Save transcript file error:', error);
    throw error;
  }
}

/**
 * 요약 텍스트를 파일로 저장
 */
export async function saveSummaryFile(
  content: string,
  meetingId: string
): Promise<FileUploadResponse> {
  try {
    const fileName = `${meetingId}.txt`;
    const filePath = `summaries/${fileName}`;

    const { data, error } = await supabaseAdmin.storage
      .from('summaries')
      .upload(filePath, content, {
        contentType: 'text/plain',
        upsert: true,
      });

    if (error) {
      throw new Error(`요약 파일 저장 실패: ${error.message}`);
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('summaries')
      .getPublicUrl(filePath);

    return {
      path: data.path,
      url: urlData.publicUrl,
    };
  } catch (error) {
    console.error('Save summary file error:', error);
    throw error;
  }
}

/**
 * Storage에서 파일 다운로드
 */
export async function downloadFile(
  bucket: 'audio-files' | 'transcripts' | 'summaries',
  path: string
): Promise<Blob> {
  try {
    const { data, error } = await supabaseAdmin.storage.from(bucket).download(path);

    if (error) {
      throw new Error(`파일 다운로드 실패: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Download file error:', error);
    throw error;
  }
}

/**
 * Storage에서 파일 삭제
 */
export async function deleteFile(
  bucket: 'audio-files' | 'transcripts' | 'summaries',
  path: string
): Promise<void> {
  try {
    const { error } = await supabaseAdmin.storage.from(bucket).remove([path]);

    if (error) {
      throw new Error(`파일 삭제 실패: ${error.message}`);
    }
  } catch (error) {
    console.error('Delete file error:', error);
    throw error;
  }
}

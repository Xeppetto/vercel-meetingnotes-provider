'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { Meeting, Transcript, Summary } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export default function MeetingDetailPage() {
  const router = useRouter();
  const params = useParams();
  const meetingId = params.id as string;

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMeetingDetails();
  }, [meetingId]);

  const fetchMeetingDetails = async () => {
    try {
      const response = await fetch(`/api/meetings/${meetingId}`);
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '조회 실패');
      }

      setMeeting(result.data.meeting);
      setTranscript(result.data.transcript || null);
      setSummary(result.data.summary || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally {
      setLoading(false);
    }
  };

  const handleSummarize = async () => {
    if (!meeting) return;

    setSummarizing(true);
    setError('');

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingId: meeting.id, model: 'claude' }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '요약 실패');
      }

      // 새로고침
      await fetchMeetingDetails();
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally {
      setSummarizing(false);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      uploaded: '업로드됨',
      transcribing: '전사 중',
      transcribed: '전사 완료',
      summarizing: '요약 중',
      completed: '완료',
      error: '오류',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="container">
        <p>로딩 중...</p>
      </div>
    );
  }

  if (error && !meeting) {
    return (
      <div className="container">
        <div style={{ padding: '1rem', background: '#ffebee', color: '#d32f2f', borderRadius: '6px' }}>
          {error}
        </div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="container">
        <p>회의를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="container">
      <button
        onClick={() => router.push('/meetings')}
        style={{
          marginBottom: '1rem',
          background: 'none',
          border: 'none',
          color: '#0070f3',
          fontSize: '1rem',
        }}
      >
        ← 목록으로
      </button>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              {meeting.title}
            </h1>
            <p style={{ color: '#666' }}>{formatDate(meeting.created_at)}</p>
          </div>
          <span className={`status status-${meeting.status}`}>
            {getStatusLabel(meeting.status)}
          </span>
        </div>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: '#ffebee', color: '#d32f2f', borderRadius: '6px', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {transcript && (
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
            전사 내용
          </h2>
          <div
            style={{
              padding: '1rem',
              background: '#f5f5f5',
              borderRadius: '6px',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.6',
            }}
          >
            {transcript.content}
          </div>
          {transcript.language && (
            <p style={{ marginTop: '0.5rem', color: '#666', fontSize: '0.875rem' }}>
              감지된 언어: {transcript.language}
            </p>
          )}
        </div>
      )}

      {!summary && transcript && (
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
            요약
          </h2>
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            전사 내용을 AI로 요약할 수 있습니다.
          </p>
          <button
            className="button"
            onClick={handleSummarize}
            disabled={summarizing}
          >
            {summarizing ? '요약 생성 중...' : 'AI 요약 생성'}
          </button>
        </div>
      )}

      {summary && (
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem' }}>
            AI 요약
          </h2>
          <div
            style={{
              padding: '1rem',
              background: '#f0f7ff',
              borderRadius: '6px',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.6',
            }}
          >
            {summary.content}
          </div>
          {summary.model_used && (
            <p style={{ marginTop: '0.5rem', color: '#666', fontSize: '0.875rem' }}>
              사용된 모델: {summary.model_used}
            </p>
          )}
        </div>
      )}

      {meeting.status === 'transcribing' && (
        <div className="card">
          <p style={{ color: '#f57c00' }}>전사 작업이 진행 중입니다...</p>
        </div>
      )}

      {meeting.status === 'summarizing' && (
        <div className="card">
          <p style={{ color: '#c2185b' }}>요약 작업이 진행 중입니다...</p>
        </div>
      )}
    </div>
  );
}

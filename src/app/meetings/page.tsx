'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Meeting } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';

export default function MeetingsPage() {
  const router = useRouter();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await fetch('/api/meetings');
      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '목록 조회 실패');
      }

      setMeetings(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally {
      setLoading(false);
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

  if (error) {
    return (
      <div className="container">
        <div style={{ padding: '1rem', background: '#ffebee', color: '#d32f2f', borderRadius: '6px' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>회의록 목록</h1>
        <button className="button" onClick={() => router.push('/')}>
          새 회의록 업로드
        </button>
      </div>

      {meetings.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>
            아직 회의록이 없습니다. 새 회의록을 업로드해보세요.
          </p>
        </div>
      ) : (
        <div>
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="card"
              style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              onClick={() => router.push(`/meetings/${meeting.id}`)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                    {meeting.title}
                  </h3>
                  <p style={{ color: '#666', fontSize: '0.875rem' }}>
                    {formatRelativeTime(meeting.created_at)}
                  </p>
                </div>
                <span className={`status status-${meeting.status}`}>
                  {getStatusLabel(meeting.status)}
                </span>
              </div>
              {meeting.error_message && (
                <p style={{ marginTop: '0.5rem', color: '#d32f2f', fontSize: '0.875rem' }}>
                  오류: {meeting.error_message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

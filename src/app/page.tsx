'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !file) {
      setError('제목과 파일을 모두 입력해주세요.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      // 회의 생성 및 파일 업로드
      const formData = new FormData();
      formData.append('title', title);
      formData.append('audioFile', file);

      const response = await fetch('/api/meetings', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || '업로드 실패');
      }

      const meetingId = result.data.id;

      // 전사 시작
      await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingId }),
      });

      // 회의 상세 페이지로 이동
      router.push(`/meetings/${meetingId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem', fontWeight: 'bold' }}>
        Meeting Notes Provider
      </h1>

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>
          새 회의록 업로드
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="title" style={{ display: 'block', marginBottom: '0.5rem' }}>
              회의 제목
            </label>
            <input
              id="title"
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 2024년 1월 정기 회의"
              disabled={uploading}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="file" style={{ display: 'block', marginBottom: '0.5rem' }}>
              오디오 파일
            </label>
            <input
              id="file"
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              disabled={uploading}
              style={{ display: 'block' }}
            />
            {file && (
              <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#666' }}>
                선택된 파일: {file.name}
              </p>
            )}
          </div>

          {error && (
            <div
              style={{
                padding: '1rem',
                background: '#ffebee',
                color: '#d32f2f',
                borderRadius: '6px',
                marginBottom: '1rem',
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="button" disabled={uploading}>
            {uploading ? '업로드 중...' : '업로드 및 전사 시작'}
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: '2rem' }}>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>회의록 목록</h2>
        <button
          className="button"
          onClick={() => router.push('/meetings')}
          style={{ background: '#666' }}
        >
          전체 회의록 보기
        </button>
      </div>

      <div style={{ marginTop: '3rem', padding: '1.5rem', background: 'white', borderRadius: '8px' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>사용 방법</h3>
        <ol style={{ paddingLeft: '1.5rem', lineHeight: '1.8' }}>
          <li>회의 제목을 입력하고 녹음 파일을 선택합니다.</li>
          <li>업로드 버튼을 클릭하면 파일이 업로드되고 자동으로 전사가 시작됩니다.</li>
          <li>전사가 완료되면 요약 버튼을 클릭하여 AI 요약을 생성할 수 있습니다.</li>
          <li>생성된 전사 및 요약 내용은 언제든지 조회할 수 있습니다.</li>
        </ol>
      </div>
    </div>
  );
}

"""
Vercel Serverless Function (Python)
오디오 파일을 전사하는 Python 함수
참고: Vercel의 Python 런타임 제한으로 인해 큰 라이브러리(whisper)는 사용 불가능할 수 있음
대안으로 OpenAI API를 사용하는 것을 권장
"""

from http.server import BaseHTTPRequestHandler
import json
import os
from typing import Dict, Any

# OpenAI API 사용 (Vercel에서 권장)
try:
    import openai
    openai.api_key = os.getenv('OPENAI_API_KEY')
except ImportError:
    openai = None


class handler(BaseHTTPRequestHandler):
    """Vercel Serverless Function Handler"""

    def do_POST(self):
        """POST 요청 처리"""
        try:
            # 요청 본문 읽기
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)

            # JSON 파싱
            data = json.loads(body.decode('utf-8'))
            audio_url = data.get('audio_url')

            if not audio_url:
                self._send_error(400, "audio_url is required")
                return

            # OpenAI Whisper API 사용
            if not openai:
                self._send_error(500, "OpenAI library not available")
                return

            # 오디오 파일 다운로드 및 전사
            # 참고: Vercel의 제한으로 인해 직접 파일 처리는 어려울 수 있음
            # 실제 구현에서는 TypeScript API를 사용하는 것을 권장

            response_data = {
                "success": True,
                "message": "Python Serverless Function은 Vercel의 제한으로 인해 TypeScript API 사용을 권장합니다.",
                "recommendation": "Use /api/transcribe instead"
            }

            self._send_response(200, response_data)

        except Exception as e:
            self._send_error(500, str(e))

    def _send_response(self, status_code: int, data: Dict[str, Any]):
        """성공 응답 전송"""
        self.send_response(status_code)
        self.send_header('Content-type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))

    def _send_error(self, status_code: int, message: str):
        """에러 응답 전송"""
        self.send_response(status_code)
        self.send_header('Content-type', 'application/json')
        self.end_headers()
        error_data = {
            "success": False,
            "error": {"message": message}
        }
        self.wfile.write(json.dumps(error_data).encode('utf-8'))

/**
 * Supabase 서버 클라이언트 설정
 * 서버 사이드에서 사용 (API Routes, Server Components)
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Supabase 서버 환경 변수가 설정되지 않았습니다.');
}

/**
 * 서버 사이드 Supabase 클라이언트 (Service Role)
 * Row Level Security를 우회할 수 있으므로 주의해서 사용
 */
export const supabaseAdmin = createClient<Database>(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

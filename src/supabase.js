import { createClient } from '@supabase/supabase-js';

// .env 파일에 저장해둔 URL과 KEY 값을 불러옴
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// 불러온 값으로 Supabase 클라이언트를 생성하여 내보냄
export const supabase = createClient(supabaseUrl, supabaseKey);
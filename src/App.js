import { useState, useEffect } from 'react'
import { supabase } from './supabase'

// ── 디자인 토큰 ──────────────────────────────────────
const CATS = [
  { name: '후기', color: '#4CAF50' },
  { name: '질문', color: '#2196F3' },
  { name: '팁',   color: '#FF9800' },
  { name: '일상', color: '#9C27B0' },
  { name: '잡담', color: '#607D8B' },
  { name: '공지', color: '#ff385c' },
]
const catColor = (name) => CATS.find(c => c.name === name)?.color ?? '#999'

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Noto Sans KR', -apple-system, sans-serif;
         background: #f0f2f5; /* PC에서 볼 때 배경을 부드러운 회색으로 변경 */ }
  
  /* 아이폰 테두리 및 그림자 완벽 제거, 반응형(가운데 정렬) 적용 */
  .phone { width: 100%; max-width: 480px; min-height: 100vh; background: #fff;
           margin: 0 auto; position: relative; overflow-x: hidden; }
  .screen { width: 100%; display: flex; flex-direction: column; min-height: 100vh; }
  
  /* 공통 */
  .flbl { font-size: 11px; font-weight: 600; color: #929292; margin-bottom: 6px; letter-spacing: .03em; }
  .finp { width: 100%; height: 48px; border: 1.5px solid #ddd; border-radius: 10px;
          padding: 0 14px; font-size: 14px; font-family: inherit; color: #222;
          background: #fff; outline: none; margin-bottom: 14px; transition: border-color .15s; }
  .finp:focus { border-color: #222; }
  .finp::placeholder { color: #c0c0c0; }
  .btn-p { width: 100%; height: 48px; background: #ff385c; color: #fff; border: none;
           border-radius: 10px; font-size: 15px; font-weight: 600; font-family: inherit;
           cursor: pointer; margin-bottom: 18px; transition: background .15s; }
  .btn-p:hover { background: #e00b41; }
  .btn-p:disabled { background: #ffd1da; cursor: default; }
  .err { font-size: 11px; color: #ff385c; margin: -10px 0 10px; min-height: 16px; }
  
  /* 로그인/회원가입 */
  .auth-wrap { padding: 0 22px; flex: 1; overflow-y: auto; }
  .logo-wrap { display: flex; flex-direction: column; align-items: center; padding: 36px 0 36px; }
  .logo-box  { width: 64px; height: 64px; background: #ff385c; border-radius: 18px;
               display: flex; align-items: center; justify-content: center;
               font-size: 30px; font-weight: 700; color: #fff; margin-bottom: 12px; }
  .logo-t { font-size: 21px; font-weight: 700; color: #222; margin-bottom: 3px; }
  .logo-s { font-size: 12px; color: #929292; }
  .page-title { font-size: 20px; font-weight: 700; color: #222; margin-bottom: 6px; }
  .page-sub   { font-size: 13px; color: #929292; margin-bottom: 24px; }
  .dvd { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; font-size: 12px; color: #c0c0c0; }
  .dvd::before,.dvd::after { content:''; flex:1; height:1px; background:#eee; }
  .link-row { text-align: center; font-size: 13px; color: #929292; }
  .link-row span { color: #ff385c; font-weight: 600; cursor: pointer; }
  
  /* 게시판 */
  .bhdr { background: #fff; padding: 0 18px; border-bottom: 1px solid #eee; flex-shrink: 0; }
  .bhdr-row { display: flex; align-items: center; justify-content: space-between; height: 52px; }
  .bhtitle { font-size: 18px; font-weight: 700; color: #222; }
  .logout-btn { display: flex; align-items: center; gap: 4px; padding: 6px 12px;
                border: 1.5px solid #eee; border-radius: 8px; background: none;
                font-size: 12px; font-weight: 600; color: #929292;
                cursor: pointer; font-family: inherit; transition: all .15s; }
  .logout-btn:hover { border-color: #ff385c; color: #ff385c; }
  .plist { flex: 1; overflow-y: auto; padding: 10px 14px 80px;
           display: flex; flex-direction: column; gap: 9px; background: #f7f7f7; }
  .pc { background: #fff; border-radius: 12px; padding: 14px 16px;
        cursor: pointer; transition: transform .1s; border: 0.5px solid rgba(0,0,0,.05); }
  .pc:hover { transform: scale(.99); }
  .pctop { display: flex; align-items: center; justify-content: space-between; margin-bottom: 7px; }
  .cat  { padding: 2px 8px; border-radius: 4px; font-size: 9px; font-weight: 700; color: #fff; }
  .ptitle { font-size: 14px; font-weight: 600; color: #222; line-height: 1.45; margin-bottom: 9px; }
  .pmeta { display: flex; align-items: center; gap: 5px; font-size: 11px; color: #c0c0c0; }
  
  /* 반응형 글쓰기 플로팅 버튼 */
  .fab { position: fixed; bottom: 28px; 
         right: calc(50% - min(50vw, 240px) + 18px);
         width: 52px; height: 52px; background: #ff385c; border-radius: 26px; border: none;
         color: #fff; font-size: 26px; cursor: pointer; display: flex; align-items: center;
         justify-content: center; box-shadow: 0 4px 16px rgba(255,56,92,.4);
         transition: transform .15s, background .15s; z-index: 10; }
  .fab:hover { background: #e00b41; transform: scale(1.05); }
  
  /* 글 작성 */
  .whdr { display: flex; align-items: center; justify-content: space-between;
          padding: 0 16px; height: 52px; border-bottom: 1px solid #eee; background: #fff; }
  .whdr-title { font-size: 16px; font-weight: 700; color: #222; }
  .wbody { flex: 1; overflow-y: auto; padding: 20px 18px; display: flex; flex-direction: column; }
  .wlbl { font-size: 11px; font-weight: 600; color: #929292; margin-bottom: 7px; letter-spacing: .03em; }
  .cat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 20px; }
  .cat-btn { height: 36px; border: 1.5px solid #eee; border-radius: 8px; background: #fff;
             font-size: 12px; font-weight: 600; font-family: inherit; color: #929292;
             cursor: pointer; transition: all .15s; }
  .cat-btn.sel { color: #fff; border-color: transparent; }
  .wtitle-inp { width: 100%; height: 50px; border: none; border-bottom: 1.5px solid #eee;
                padding: 0 2px; font-size: 16px; font-weight: 600; font-family: inherit;
                color: #222; outline: none; background: transparent; margin-bottom: 20px; }
  .wtitle-inp::placeholder { color: #c0c0c0; font-weight: 400; }
  .wcontent-inp { width: 100%; flex: 1; min-height: 240px; border: none; padding: 2px;
                  font-size: 14px; font-family: inherit; color: #222; outline: none;
                  background: transparent; resize: none; line-height: 1.75; }
  .wcontent-inp::placeholder { color: #c0c0c0; }
  .wfooter { padding: 12px 18px; border-top: 1px solid #eee;
             display: flex; align-items: center; justify-content: space-between; background: #fff; }
  .wchar { font-size: 11px; color: #c0c0c0; }
  .submit-btn { height: 40px; padding: 0 24px; background: #ff385c; color: #fff; border: none;
                border-radius: 10px; font-size: 14px; font-weight: 700; font-family: inherit;
                cursor: pointer; transition: background .15s; }
  .submit-btn:hover { background: #e00b41; }
  .submit-btn:disabled { background: #ffd1da; cursor: default; }
  
  /* 상세 */
  .dhdr { display: flex; align-items: center; justify-content: space-between;
          padding: 0 16px; height: 52px; background: #fff; border-bottom: 1px solid #eee; }
  .back { width: 34px; height: 34px; border: none; background: none; cursor: pointer;
          font-size: 20px; color: #222; border-radius: 17px; transition: background .15s; }
  .back:hover { background: #f2f2f2; }
  .dbody { flex: 1; overflow-y: auto; padding-bottom: 72px; }
  .dca { padding: 20px; }
  .dposttitle { font-size: 18px; font-weight: 700; color: #222; line-height: 1.4; margin-bottom: 16px; }
  .arow { display: flex; align-items: center; gap: 10px; padding-bottom: 18px; border-bottom: 1px solid #eee; }
  .av { width: 36px; height: 36px; border-radius: 18px; background: #f2f2f2;
        display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; color: #929292; }
  .aname { font-size: 13px; font-weight: 600; color: #222; }
  .atime { font-size: 11px; color: #c0c0c0; margin-top: 2px; }
  .pbody { font-size: 14px; color: #3f3f3f; line-height: 1.8; white-space: pre-line; padding: 18px 20px; }
  .cs-div { height: 8px; background: #f7f7f7; border-top: 1px solid #eee; border-bottom: 1px solid #eee; }
  .cs { padding: 16px 20px 0; }
  .ctitle { font-size: 14px; font-weight: 700; color: #222; margin-bottom: 14px; }
  .ci { display: flex; gap: 10px; margin-bottom: 16px; }
  .cav { width: 30px; height: 30px; border-radius: 15px; background: #f2f2f2;
         display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #929292; }
  .cname { font-size: 12px; font-weight: 600; color: #222; }
  .ctime { font-size: 10px; color: #c0c0c0; margin-left: 5px; }
  .ctxt { font-size: 12px; color: #3f3f3f; line-height: 1.55; margin-top: 3px; }
  
  /* 반응형 하단 댓글 입력창 */
  .cinbar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
            width: 100%; max-width: 480px; height: 64px; background: #fff; border-top: 1px solid #eee;
            display: flex; align-items: center; padding: 0 14px; gap: 8px; z-index: 20; }
  .cinp { flex: 1; height: 38px; border: 1.5px solid #eee; border-radius: 19px;
          padding: 0 14px; font-size: 13px; font-family: inherit; color: #222;
          background: #f7f7f7; outline: none; transition: border-color .15s; }
  .cinp:focus { border-color: #222; background: #fff; }
  .cinp::placeholder { color: #c0c0c0; }
  .csend { height: 38px; padding: 0 16px; background: #ff385c; color: #fff; border: none;
           border-radius: 19px; font-size: 13px; font-weight: 600; font-family: inherit; cursor: pointer; }
  .csend:disabled { background: #ffd1da; cursor: default; }
  
  /* 반응형 모달(팝업) 화면 */
  .modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,.45);
              display: flex; align-items: flex-end; z-index: 100;
              width: 100%; max-width: 480px; left: 50%; transform: translateX(-50%); }
  .modal-sheet { background: #fff; border-radius: 20px 20px 0 0; padding: 24px 22px 36px; width: 100%; }
  .modal-title { font-size: 16px; font-weight: 700; color: #222; margin-bottom: 6px; }
  .modal-sub   { font-size: 13px; color: #929292; margin-bottom: 24px; }
  .modal-btns  { display: flex; flex-direction: column; gap: 9px; }
  .m-confirm { width: 100%; height: 48px; background: #ff385c; color: #fff; border: none;
               border-radius: 10px; font-size: 15px; font-weight: 600; font-family: inherit; cursor: pointer; }
  .m-cancel  { width: 100%; height: 48px; background: #f7f7f7; color: #222; border: none;
               border-radius: 10px; font-size: 15px; font-weight: 500; font-family: inherit; cursor: pointer; }
  
  /* 로딩 */
  .loading { display: flex; align-items: center; justify-content: center;
             height: 120px; color: #929292; font-size: 14px; }
`

// ── 유틸 ─────────────────────────────────────────────
const timeAgo = (iso) => {
  const d = Math.floor((Date.now() - new Date(iso)) / 1000)
  if (d < 60)  return '방금 전'
  if (d < 3600) return `${Math.floor(d/60)}분 전`
  if (d < 86400) return `${Math.floor(d/3600)}시간 전`
  return `${Math.floor(d/86400)}일 전`
}
const initials = (name='?') => name[0].toUpperCase()

// ── 컴포넌트 ──────────────────────────────────────────
function LoginScreen() {
  const [email, setEmail] = useState('')
  const [pw,    setPw]    = useState('')
  const [err,   setErr]   = useState('')
  const [loading, setLoading] = useState(false)

  async function doLogin() {
    if (!email || !pw) { setErr('이메일과 비밀번호를 입력해주세요'); return }
    setLoading(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    if (error) setErr('이메일 또는 비밀번호가 올바르지 않습니다')
    setLoading(false)
  }

  return (
    <div className="screen">
      <div className="auth-wrap">
        <div className="logo-wrap">
          <div className="logo-box">C</div>
          <div className="logo-t">커뮤니티</div>
          <div className="logo-s">함께 나누는 이야기</div>
        </div>
        <div className="flbl">이메일</div>
        <input className="finp" type="email" placeholder="이메일을 입력하세요"
          value={email} onChange={e=>setEmail(e.target.value)} />
        <div className="flbl">비밀번호</div>
        <input className="finp" type="password" placeholder="비밀번호를 입력하세요"
          value={pw} onChange={e=>setPw(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&doLogin()} />
        <div className="err">{err}</div>
        <button className="btn-p" onClick={doLogin} disabled={loading}>
          {loading ? '로그인 중...' : '로그인'}
        </button>
        {/* 회원가입으로 넘어가는 링크와 버튼을 삭제했습니다. */}
      </div>
    </div>
  )
}

// SignupScreen 컴포넌트는 완전히 삭제되었습니다.

function BoardScreen({ user, onPost, onLogout }) {
  const [posts,   setPosts]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('posts')
      .select('*, profiles(username)')
      .order('created_at', { ascending: false })
      .then(({ data }) => { setPosts(data || []); setLoading(false) })
  }, [])

  return (
    <div className="screen" style={{background:'#f7f7f7'}}>
      <div className="bhdr">
        <div className="bhdr-row">
          <div className="bhtitle">자유게시판</div>
          <button className="logout-btn" onClick={onLogout}>로그아웃</button>
        </div>
      </div>
      <div className="plist">
        {loading && <div className="loading">불러오는 중...</div>}
        {posts.map(p => (
          <div key={p.id} className="pc" onClick={() => onPost(p)}>
            <div className="pctop">
              <span className="cat" style={{background: catColor(p.category)}}>{p.category}</span>
              <span style={{fontSize:10,color:'#c0c0c0'}}>{timeAgo(p.created_at)}</span>
            </div>
            <div className="ptitle">{p.title}</div>
            <div className="pmeta">
              <span style={{fontWeight:600,color:'#929292'}}>{p.profiles?.username}</span>
            </div>
          </div>
        ))}
      </div>
      <button className="fab" onClick={() => onPost(null)}>＋</button>
    </div>
  )
}

function WriteScreen({ user, onBack, onDone }) {
  const [title,   setTitle]   = useState('')
  const [content, setContent] = useState('')
  const [cat,     setCat]     = useState(null)
  const [loading, setLoading] = useState(false)
  const [showLeave, setShowLeave] = useState(false)

  async function submit() {
    if (!title.trim() || !content.trim() || !cat) return
    setLoading(true)
    const { error } = await supabase.from('posts').insert({
      title: title.trim(),
      content: content.trim(),
      category: cat,
      auth_id: user.id,
    })
    if (!error) onDone()
    setLoading(false)
  }

  function tryBack() {
    if (title || content) setShowLeave(true)
    else onBack()
  }

  return (
    <div className="screen">
      <div className="whdr">
        <button className="back" onClick={tryBack}>←</button>
        <span className="whdr-title">새 글 작성</span>
        <div style={{width:34}}/>
      </div>
      <div className="wbody">
        <div className="wlbl">카테고리</div>
        <div className="cat-grid">
          {CATS.map(c => (
            <button key={c.name}
              className={'cat-btn' + (cat===c.name?' sel':'')}
              style={cat===c.name ? {background:c.color,borderColor:c.color} : {}}
              onClick={() => setCat(cat===c.name ? null : c.name)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="wlbl">제목</div>
        <input className="wtitle-inp" placeholder="제목을 입력하세요"
          value={title} onChange={e=>setTitle(e.target.value)} maxLength={100}/>
        <div className="wlbl">내용</div>
        <textarea className="wcontent-inp" placeholder="내용을 자유롭게 작성해보세요..."
          value={content} onChange={e=>setContent(e.target.value)} maxLength={2000}/>
      </div>
      <div className="wfooter">
        <span className="wchar">{content.length} / 2000</span>
        <button className="submit-btn" onClick={submit}
          disabled={!title.trim()||!content.trim()||!cat||loading}>
          {loading ? '등록 중...' : '등록하기'}
        </button>
      </div>
      {showLeave && (
        <div className="modal-bg">
          <div className="modal-sheet">
            <div className="modal-title">작성을 취소할까요?</div>
            <div className="modal-sub">지금 나가면 작성 중인 내용이 사라집니다</div>
            <div className="modal-btns">
              <button className="m-confirm" style={{background:'#222'}} onClick={onBack}>나가기</button>
              <button className="m-cancel" onClick={()=>setShowLeave(false)}>계속 작성</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DetailScreen({ post, user, onBack }) {
  const [comments, setComments] = useState([])
  const [text,     setText]     = useState('')
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    supabase
      .from('comments')
      .select('*, profiles(username)')
      .eq('post_id', post.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setComments(data || []))
  }, [post.id])

  async function sendComment() {
    if (!text.trim() || loading) return
    setLoading(true)
    const { data, error } = await supabase.from('comments').insert({
      post_id: post.id,
      auth_id: user.id,
      content: text.trim(),
    }).select('*, profiles(username)').single()
    if (!error) { setComments(prev => [data, ...prev]); setText('') }
    setLoading(false)
  }

  return (
    <div className="screen">
      <div className="dhdr">
        <button className="back" onClick={onBack}>←</button>
        <span style={{fontSize:16,fontWeight:600,color:'#222'}}>게시글</span>
        <div style={{width:34}}/>
      </div>
      <div className="dbody">
        <div className="dca">
          <div style={{marginBottom:10}}>
            <span className="cat" style={{background:catColor(post.category)}}>{post.category}</span>
          </div>
          <div className="dposttitle">{post.title}</div>
          <div className="arow">
            <div className="av">{initials(post.profiles?.username)}</div>
            <div>
              <div className="aname">{post.profiles?.username}</div>
              <div className="atime">{timeAgo(post.created_at)}</div>
            </div>
          </div>
        </div>
        <div className="pbody">{post.content}</div>
        <div className="cs-div"/>
        <div className="cs">
          <div className="ctitle">댓글 {comments.length}</div>
          {comments.length === 0 && (
            <div style={{textAlign:'center',color:'#c0c0c0',fontSize:13,padding:'24px 0'}}>
              첫 댓글을 남겨보세요!
            </div>
          )}
          {comments.map(c => (
            <div key={c.id} className="ci">
              <div className="cav">{initials(c.profiles?.username)}</div>
              <div>
                <div>
                  <span className="cname">{c.profiles?.username}</span>
                  <span className="ctime">{timeAgo(c.created_at)}</span>
                </div>
                <div className="ctxt">{c.content}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="cinbar">
        <input className="cinp" placeholder="댓글을 입력하세요..."
          value={text} onChange={e=>setText(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&sendComment()}/>
        <button className="csend" onClick={sendComment} disabled={!text.trim()||loading}>
          등록
        </button>
      </div>
    </div>
  )
}

// ── 루트 앱 ────────────────────────────────────────────
export default function App() {
  // authScreen 관련 state 삭제
  const [screen,     setScreen]     = useState('board')  // 'board' | 'write' | 'detail'
  const [user,       setUser]       = useState(null)
  const [post,       setPost]       = useState(null)
  const [showLogout, setShowLogout] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  function handlePost(p) {
    if (p === null) { setScreen('write') }
    else { setPost(p); setScreen('detail') }
  }

  if (!user) {
    return (
      <>
        <style>{css}</style>
        <div className="phone">
          {/* 로그인 화면만 렌더링되도록 단순화했습니다. */}
          <LoginScreen />
        </div>
      </>
    )
  }

  return (
    <>
      <style>{css}</style>
      <div className="phone">
        {screen === 'board' && (
          <BoardScreen user={user} onPost={handlePost} onLogout={() => setShowLogout(true)} />
        )}
        {screen === 'write' && (
          <WriteScreen user={user} onBack={() => setScreen('board')} onDone={() => setScreen('board')} />
        )}
        {screen === 'detail' && post && (
          <DetailScreen post={post} user={user} onBack={() => setScreen('board')} />
        )}
        {showLogout && (
          <div className="modal-bg">
            <div className="modal-sheet">
              <div className="modal-title">로그아웃 하시겠어요?</div>
              <div className="modal-sub">로그인 화면으로 이동합니다</div>
              <div className="modal-btns">
                <button className="m-confirm" onClick={() => { supabase.auth.signOut(); setShowLogout(false) }}>로그아웃</button>
                <button className="m-cancel" onClick={() => setShowLogout(false)}>취소</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
